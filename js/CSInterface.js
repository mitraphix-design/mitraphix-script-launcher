/**
 * CSInterface - Core Version
 * Architect: Mitraphix Code Architect
 * Description: A clean, robust, and copy-pasteable version of Adobe's CSInterface.
 * It strictly handles the bridge between CEP (HTML/JS) and ExtendScript (JSX).
 */

/**
 * SystemPath constants for getSystemPath.
 */
var SystemPath = {
    USER_DATA: "userData",
    COMMON_FILES: "commonFiles",
    MY_DOCUMENTS: "myDocuments",
    APPLICATION: "application",
    EXTENSION: "extension",
    HOST_APPLICATION: "hostApplication"
};

function CSInterface() {}

// Attach to constructor for standard Adobe compatibility
CSInterface.SystemPath = SystemPath;

/**
 * Executes an ExtendScript (JSX) string.
 * @param {String} script - The JSX string to execute.
 * @param {Function} callback - The callback function to handle the result.
 */
CSInterface.prototype.evalScript = function(script, callback) {
    if (callback === null || callback === undefined) {
        callback = function(result) {};
    }
    try {
        if (window.__adobe_cep__) {
            window.__adobe_cep__.evalScript(script, callback);
        } else {
            console.error("CSInterface Error: window.__adobe_cep__ not found.");
        }
    } catch (e) {
        console.error("CSInterface Error: Failed to execute evalScript.\n", e);
    }
};

/**
 * Gets the host environment information.
 * @returns {Object} JSON Object containing host info (appId, version, etc.)
 */
CSInterface.prototype.getHostEnvironment = function() {
    try {
        if (window.__adobe_cep__) {
            return JSON.parse(window.__adobe_cep__.getHostEnvironment());
        }
    } catch (e) {}
    return null;
};

/**
 * Gets the ID of the current extension.
 * @returns {String} Extension ID
 */
CSInterface.prototype.getExtensionID = function() {
    try {
        if (window.__adobe_cep__) {
            return window.__adobe_cep__.getExtensionId();
        }
    } catch (e) {}
    return "";
};

/**
 * Retrieves the System Path.
 * @param {String} pathType - Type of path (e.g., 'userData', 'commonFiles', 'myDocuments')
 * @returns {String} The absolute path.
 */
CSInterface.prototype.getSystemPath = function(pathType) {
    var path = "";
    try {
        if (window.__adobe_cep__) {
            path = window.__adobe_cep__.getSystemPath(pathType);
            try { path = decodeURI(path); } catch(e) {}
            
            var OSVersion = this.getOSInformation();
            if (OSVersion.indexOf("Windows") >= 0) {
                path = path.replace("file:///", "");
            } else if (OSVersion.indexOf("Mac") >= 0) {
                path = path.replace("file://", "");
            }
        }
    } catch (e) {
        console.error("CSInterface Error: Failed to get system path.", e);
    }
    return path;
};

/**
 * Retrieves the OS Information.
 * @returns {String} Operating System details.
 */
CSInterface.prototype.getOSInformation = function() {
    var userAgent = navigator.userAgent;
    if ((navigator.platform === "MacIntel") || (navigator.platform === "Macintosh")) {
        var result = "Mac OS ";
        var match = userAgent.match(/Mac OS X ([0-9_]+)/);
        if (match) {
            result += match[1].replace(/_/g, ".");
        }
        return result;
    } else if (userAgent.indexOf("Windows") >= 0) {
        return "Windows";
    }
    return "Unknown OS";
};

/**
 * Opens a URL in the default native web browser.
 * @param {String} url - The URL to open.
 */
CSInterface.prototype.openURLInDefaultBrowser = function(url) {
    try {
        if (window.__adobe_cep__) {
            window.__adobe_cep__.openURLInDefaultBrowser(url);
        }
    } catch (e) {}
};

/**
 * Adds an event listener to CEP events.
 * @param {String} type - The event type.
 * @param {Function} listener - The event handler.
 * @param {Object} obj - Optional object.
 */
CSInterface.prototype.addEventListener = function(type, listener, obj) {
    try {
        if (window.__adobe_cep__) {
            window.__adobe_cep__.addEventListener(type, listener, obj);
        }
    } catch (e) {}
};

/**
 * Removes a CEP event listener.
 * @param {String} type - The event type.
 * @param {Function} listener - The event handler.
 * @param {Object} obj - Optional object.
 */
CSInterface.prototype.removeEventListener = function(type, listener, obj) {
    try {
        if (window.__adobe_cep__) {
            window.__adobe_cep__.removeEventListener(type, listener, obj);
        }
    } catch (e) {}
};

/**
 * Dispatches a CEP event.
 * @param {Object} event - The CEPEvent object to dispatch.
 */
CSInterface.prototype.dispatchEvent = function(event) {
    try {
        if (window.__adobe_cep__) {
            if (typeof event.data === "object") {
                event.data = JSON.stringify(event.data);
            }
            window.__adobe_cep__.dispatchEvent(event);
        }
    } catch (e) {}
};

/**
 * Gets the UI scale factor.
 */
CSInterface.prototype.getScaleFactor = function() {
    try {
        if (window.__adobe_cep__) {
            return window.__adobe_cep__.getScaleFactor();
        }
    } catch (e) {}
    return 1;
};

/**
 * Request to close the current extension.
 */
CSInterface.prototype.closeExtension = function() {
    try {
        if (window.__adobe_cep__) {
            window.__adobe_cep__.closeExtension();
        }
    } catch (e) {}
};

/**
 * Constructs a new CEPEvent object.
 */
function CEPEvent(type, scope) {
    this.type = type;
    this.scope = scope;
    this.appId = "";
    this.extensionId = "";
    this.data = "";
}
