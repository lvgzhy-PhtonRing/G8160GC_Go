// 0924 ∫∏•ƒ•Í°º§Œ•·•À•Â°º§Ú°¢±¶•⁄°º•∏§ŒURL§ÚºË∆¿§∑§∆ø≠ƒ•§π§Î
// ∆±¥¸•‹•ø•Û§Œ•’•Ì°º•∆•£•Û•∞(2002.10.8)

function expandAndCollapse(menuItem, menusrc){

//var menuItem;
//var menusrc;
	if( menuItem.style.display == "none"){
		menuItem.style.display = "block";
		menusrc.src = "./image/opened.gif";
	} else {
		menuItem.style.display = "none";
		menusrc.src = "./image/closed.gif";
	}

}

function selectAndShow(pageId){

//var pageId;
var pageLink;
var pagePath;
var showLink;
var srcURL;
var preSrcURL;
var iconName = "document.gif";
var documentURL;
var currentDocumentName;
var documentNameLength = 15;
var currentDocumentId;

	pageLink = pageId.substring(0, 10);
	pagePath = pageId.substring(0, 4);
	showLink = "./data/" + pagePath + "/" + pageId + ".html";
	parent.mainFrame.location.href = showLink;

// •…•≠•Â•·•Û•»§Œ•¢•§•≥•Û§Ú —ππ§π§Î§ø§· "document.gif" §Œ
// ¡∞§Œ…Ù ¨§Œ URL §ÚºË§ÍΩ–§π

	srcURL = parent.menuFrame.document.all.item(pageId).src;
	preSrcURL = srcURL.substring(0, (srcURL.length - (iconName.length)));

// •¢•§•≥•Û§Œ —ππ
// ∏Ω∫ﬂ§Œ mainFrame §Œ URL §ÚºË§ÍΩ–§π

	documentURL = parent.mainFrame.document.URL;
	currentDocumentName = documentURL.substring((documentURL.length - documentNameLength), documentURL.length);

// currentDocumentName §À§œ∏Ω∫ﬂ…Ωº®§µ§Ï§∆§§§Î•⁄°º•∏§Œ•’•°•§•ÎÃæ§¨∆˛§√§∆§§§Î
// °÷.html°◊§ÚΩ¸§§§ø•’•°•§•ÎÃæ§Œƒπ§µ§œ°÷10°◊§À∏«ƒÍ

	currentDocumentId = currentDocumentName.substring(0, 10);
	myitemsrc = preSrcURL + "selected.gif"
	myitemsrcorg = preSrcURL + "document.gif"

	if(parent.menuFrame.document.all.item(pageId).src == myitemsrcorg){
		parent.menuFrame.document.all.item(pageId).src = myitemsrc;
	if(pageId.substring(1, 2) == currentDocumentId.substring(1, 2)){
		parent.menuFrame.document.all.item(currentDocumentId).src = myitemsrcorg;
		}
	}

// 20020922 treeindex •⁄°º•∏§Œ∞Ï»÷æÂ§Œ•Í•Û•Ø§Ú±¶•⁄°º•∏§»∆∞≈™§À∆±¥¸§µ§ª§Î
// °÷±¶•⁄°º•∏§»§Œ∆±¥¸°◊§œ•Í•Û•Ø§Œ∫«ΩÈ§ §Œ§« links[0]
// ∏´§‰§π§Ø§π§Î§ø§·°¢Ã·§Í§œ§Ω§Œ•÷•Ì•√•Ø° Sa01674g21 § §È Sa01674°À§À§∑§∆§§§Î

	parent.menuFrame.document.links[0].href = "#" + pageId.substring(0, 7);

}

//---------------------------------------------------------------------------
// 0924 ∫∏•ƒ•Í°º§Œ•·•À•Â°º§Ú°¢±¶•⁄°º•∏§ŒURL§ÚºË∆¿§∑§∆ø≠ƒ•§π§Î
function treeCheck(){
(new Image()).src = "image/selected.gif";

var pageLink;
var pagePath;
var showLink;
var srcURL;
var preSrcURL;
var iconName = "document.gif";
var documentURL;
var currentDocumentName;
var documentMenuNameLength = 10;
var documentMainNameLength = 15;
var currentDocumentId;

// •¢•§•≥•Û§Œ —ππ
// ∏Ω∫ﬂ§Œ mainFrame §Œ URL §ÚºË§ÍΩ–§π

	documentMenuURL = parent.menuFrame.document.location.href;
	documentMainURL = myURL = parent.mainFrame.document.location.href;

	currentDocumentMenuName = documentMenuURL.substring((documentMenuURL.length - documentMenuNameLength), documentMenuURL.length);
	currentDocumentMainName = documentMainURL.substring((documentMainURL.length - documentMainNameLength), documentMainURL.length);

//•ƒ•Í°º•’•°•§•Î§Œ 5 ∑ÂÃ‹§»°¢À‹ ∏•’•°•§•Î§Œ 2 ∑ÂÃ‹§Ú»Ê≥”§∑§∆°¢•´•∆•¥•Í°º§¨∆±§∏§»§≠§À°¢•·•À•Â°º§Úø≠ƒ•§π§Î
currentMenuId = currentDocumentMenuName.substring(4,5);
currentMainId = currentDocumentMainName.substring(1,2);
MainId = currentDocumentMainName.substring(0,10);
	if (currentMenuId == currentMainId){
		menuExpand(MainId);
		}
// ∆±¥¸•‹•ø•Û§Œ•’•Ì°º•∆•£•Û•∞

	viewDouki();

//
}

// ∆±¥¸•‹•ø•Û§Œ•’•Ì°º•∆•£•Û•∞(2002.10.8)
function viewDouki(){
var offY = 4; //btn §Œ∫∏§´§È§Œ…Ωº®∞Ã√÷
	sy = document.body.scrollTop;
	document.all["closerToHome"].style.top = sy + offY;
	setTimeout("viewDouki()",1000);
}



function menuExpand(itemId){

	var itemId;
	var itemImg;
	var itemIdParent;
	var itemIdParentImg;
	var itemIdGrand;
	var itemIdGrandImg;

// •¢•§•≥•Û§Ú —ππ§∑§∆•ƒ•Í°º§Ú≥´§Ø§ø§·°¢…¨Õ◊§  id §ÚºË∆¿

	itemIdGrand = "_" + itemId.substring(0, 4); // * _S001
	itemIdGrandImg = itemId.substring(0, 4) + "src"; // * S001src
	itemIdParent = "_" + itemId.substring(0, 7); // * _S001001
	itemIdParentImg = itemId.substring(0, 7) + "src"; // * S001001src

// ÉcÉäÅ[ÇÃï\é¶ÇïœçX

	// ====================================================================
	// Modified by Daitec (2006/4/11)
	// Reason: 
	//   To fix the JavaScript Runtime Error: "Object not defined. Line 139"
	// Cause:
	//   When link icon is clicked in other than GI section and
	//     if the target link is a SIE without folder icon in the GI section, 
	//     then the original code tried to apply display style to a null object.
	// Remedy:
	//    Check the first 4 letters of the category ID (parent ID) of target SIE.
	//    If the SIE belongs to the null parent, then use the code from the original
	//    source to change the display style property.
	// Remarks:
	//    This is original bug (error) that exists originally in the sample.
	//    Daitec has fixed the bug by this modification.
	// ====================================================================
	var compID;
	compID =  itemId.substring(0, 4);
	if((compID != "Sa01") && (compID != "Sa02") && (compID != "Sa03") && (compID != "Sa04") && (compID != "Sa05") && (compID != "Sa06") && (compID != "Sa07") && (compID != "Sa09"))
	{
		parent.menuFrame.document.all.item(itemIdGrand).style.display = "block";
		parent.menuFrame.document.all.item(itemIdGrandImg).src = "./image/opened.gif";
		parent.menuFrame.document.all.item(itemIdParent).style.display = "block";
		parent.menuFrame.document.all.item(itemIdParentImg).src = "./image/opened.gif";
	} 
	// ====================================================================


// ----------------------------------------------------------------------

var srcURL;
var preSrcURL;
var iconName = "document.gif";

// •…•≠•Â•·•Û•»§Œ•¢•§•≥•Û§Ú —ππ§π§Î§ø§· "document.gif" §Œ
// ¡∞§Œ…Ù ¨§Œ URL §ÚºË§ÍΩ–§π

	srcURL = parent.menuFrame.document.all.item(itemId).src;
	preSrcURL = srcURL.substring(0, (srcURL.length - (iconName.length)));

// •¢•§•≥•Û§Œ —ππ
// •Í•Û•Ø¿Ë§Œ id §œ itemId §À≥ «º∫—§ﬂ

// °÷.html°◊§ÚΩ¸§§§ø•’•°•§•ÎÃæ§Œƒπ§µ§œ°÷10°◊§À∏«ƒÍ

	if(parent.menuFrame.document.all.item(itemId).src == (preSrcURL + "document.gif")){
		parent.menuFrame.document.all.item(itemId).src = preSrcURL + "selected.gif";
	}

	document.links[0].href = "#" + itemId.substring(0, 7);

}

// ----------------------------------------------------------------------
