package main

import (
	"bufio"
	"fmt"
	"log"
	"net"
	"net/http"
	"os"
	"os/exec"
	"os/signal"
	"path/filepath"
	"strings"
	"syscall"
	"time"
)

func main() {
	exePath, err := os.Executable()
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error: %v\n", err)
		os.Exit(1)
	}
	exePath, _ = filepath.EvalSymlinks(exePath)
	rootDir := filepath.Dir(exePath)

	if err := os.Chdir(rootDir); err != nil {
		fmt.Fprintf(os.Stderr, "Error changing to app directory: %v\n", err)
		os.Exit(1)
	}

	if _, err := os.Stat(filepath.Join(rootDir, "car_info.ci")); os.IsNotExist(err) {
		fmt.Fprintf(os.Stderr, "Error: car_info.ci not found.\n")
		fmt.Fprintf(os.Stderr, "Place this program in the G8160GC manual directory.\n")
		fmt.Fprintf(os.Stderr, "Current directory: %s\n", rootDir)
		fmt.Fprintf(os.Stderr, "\nPress Enter to exit...")
		bufio.NewReader(os.Stdin).ReadString('\n')
		os.Exit(1)
	}

	port := findAvailablePort(8080)
	fs := http.FileServer(http.Dir(rootDir))

	// Main handler with logging, charset detection, and URL fallback
	var handler http.HandlerFunc = func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path == "/favicon.ico" {
			w.WriteHeader(http.StatusNoContent)
			return
		}

		origPath := r.URL.Path

		// ---- URL fallback: old JS may generate paths missing /contents/ prefix ----
		// Try the original path first; if 404, try prepending /contents/
		// and other common mappings.
		resolvedPath := resolvePath(rootDir, origPath)
		if resolvedPath != origPath {
			log.Printf("[redirect] %s -> %s", origPath, resolvedPath)
			r.URL.Path = resolvedPath
		}

		ext := strings.ToLower(filepath.Ext(r.URL.Path))
		switch ext {
		case ".html", ".htm":
			charset := detectCharset(rootDir, r.URL.Path)
			w.Header().Set("Content-Type", "text/html; charset="+charset)
		case ".js":
			w.Header().Set("Content-Type", "application/javascript; charset=gb2312")
		case ".css":
			w.Header().Set("Content-Type", "text/css; charset=gb2312")
		}

		w.Header().Set("Cache-Control", "no-cache, must-revalidate")

		lw := &loggingResponseWriter{ResponseWriter: w, status: 200}
		fs.ServeHTTP(lw, r)

		if lw.status >= 400 {
			log.Printf("[%d] %s %s (original: %s)", lw.status, r.Method, r.URL.Path, origPath)
		}
	}

	addr := fmt.Sprintf("127.0.0.1:%d", port)
	url := fmt.Sprintf("http://localhost:%d", port)

	srv := &http.Server{
		Addr:         addr,
		Handler:      handler,
		ReadTimeout:  30 * time.Second,
		WriteTimeout: 30 * time.Second,
	}

	go func() {
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			fmt.Fprintf(os.Stderr, "Server error: %v\n", err)
		}
	}()

	time.Sleep(300 * time.Millisecond)

	fmt.Println()
	fmt.Println("  ========================================")
	fmt.Println("   SUBARU FORESTER 维修手册")
	fmt.Println("   G8160GC  |  2011")
	fmt.Println("  ========================================")
	fmt.Println()
	fmt.Printf("  地址 : %s\n", url)
	fmt.Println()
	fmt.Println("  按 Ctrl+C 或关闭此窗口停止服务器")
	fmt.Println("  (非200状态码和所有HTML请求会显示在下方)")
	fmt.Println()

	openBrowser(url)

	sig := make(chan os.Signal, 1)
	signal.Notify(sig, os.Interrupt, syscall.SIGTERM)

	go func() {
		scanner := bufio.NewScanner(os.Stdin)
		for scanner.Scan() {
			openBrowser(url)
			fmt.Println("  浏览器已打开")
		}
	}()

	<-sig
	fmt.Println()
	fmt.Println("  正在关闭...")
	srv.Close()
}

// loggingResponseWriter wraps http.ResponseWriter to capture the status code.
type loggingResponseWriter struct {
	http.ResponseWriter
	status int
}

func (w *loggingResponseWriter) WriteHeader(code int) {
	w.status = code
	w.ResponseWriter.WriteHeader(code)
}

func findAvailablePort(start int) int {
	for port := start; port < start+100; port++ {
		addr := fmt.Sprintf("127.0.0.1:%d", port)
		ln, err := net.Listen("tcp", addr)
		if err == nil {
			ln.Close()
			return port
		}
	}
	return start
}

func detectCharset(root, urlPath string) string {
	urlPath = filepath.Clean(strings.TrimPrefix(urlPath, "/"))
	fullPath := filepath.Join(root, urlPath)

	f, err := os.Open(fullPath)
	if err != nil {
		return "gb2312"
	}
	defer f.Close()

	buf := make([]byte, 2048)
	n, _ := f.Read(buf)
	content := string(buf[:n])

	if strings.Contains(content, "charset=utf-8") ||
		strings.Contains(content, "charset=UTF-8") ||
		strings.Contains(content, "<!DOCTYPE html>") {
		return "utf-8"
	}
	return "gb2312"
}

// resolvePath tries to find the real file when the requested path doesn't exist.
// Old JS often navigates to paths relative to the CD root, missing /contents/.
// Because we serve via internal rewrite (not HTTP redirect), the browser's base URL
// for relative resolution stays at the wrong path, so we need fallback for all
// resource types (JS, CSS, images, data files) too.
func resolvePath(root, urlPath string) string {
	if urlPath == "/" || urlPath == "" {
		return urlPath
	}

	// Normalize: strip leading slash, use forward slashes
	cleanPath := strings.TrimPrefix(filepath.ToSlash(filepath.Clean(strings.TrimPrefix(urlPath, "/"))), "./")

	// 1. If the file exists at the original path, use it.
	if fileExists(filepath.Join(root, cleanPath)) {
		return urlPath
	}

	// 2. Try prepending /contents/
	if alt := tryPath(root, "contents", cleanPath); alt != "" {
		return alt
	}

	// 3. For /data/... paths, try /contents/data/...
	if strings.HasPrefix(cleanPath, "data/") {
		if alt := tryPath(root, "contents", cleanPath); alt != "" {
			return alt
		}
	}

	// 4. For bare filenames (JS, CSS, images) that might be in contents/ or subdirectories
	barePaths := []string{
		"contents/" + cleanPath,
		"contents/img/" + cleanPath,
		"contents/image/" + cleanPath,
		"contents/data/" + cleanPath,
		"contents/data/image/" + cleanPath,
	}
	for _, p := range barePaths {
		if fileExists(filepath.Join(root, filepath.FromSlash(p))) {
			return "/" + p
		}
	}

	// 5. For section-data paths like /S904/S904xxx.html, try /contents/data/S904/...
	parts := strings.SplitN(cleanPath, "/", 2)
	if len(parts) == 1 && len(parts[0]) >= 6 {
		// Single component like "S165001a03.html" — might be in contents/data/S165/
		section := parts[0][:4] // "S165"
		alt := "contents/data/" + section + "/" + parts[0]
		if fileExists(filepath.Join(root, filepath.FromSlash(alt))) {
			return "/" + alt
		}
	}
	if len(parts) == 2 && strings.HasPrefix(parts[0], "S") {
		alt := "contents/data/" + cleanPath
		if fileExists(filepath.Join(root, filepath.FromSlash(alt))) {
			return "/" + alt
		}
	}

	return urlPath
}

func tryPath(root, prefix, rest string) string {
	alt := filepath.Join(root, prefix, rest)
	if fileExists(alt) {
		return "/" + filepath.ToSlash(filepath.Join(prefix, rest))
	}
	return ""
}

func fileExists(path string) bool {
	_, err := os.Stat(path)
	return err == nil
}

func openBrowser(url string) {
	var cmd *exec.Cmd
	if isWindows() {
		cmd = exec.Command("rundll32", "url.dll,FileProtocolHandler", url)
	} else if isMacOS() {
		cmd = exec.Command("open", url)
	} else {
		cmd = exec.Command("xdg-open", url)
	}
	cmd.Start()
}

func isWindows() bool {
	return strings.Contains(os.Getenv("OS"), "Windows") || filepath.Separator == '\\'
}

func isMacOS() bool {
	_, err := os.Stat("/System/Library/CoreServices/SystemVersion.plist")
	return err == nil
}
