/**
 * hostscript.jsx - Backend 
 */

if (typeof MitraphixBackend === "undefined") {
    var MitraphixBackend = {
    escapeStr: function(str) {
        if (!str) return "";
        return str.replace(/\\/g, '\\\\')
                  .replace(/"/g, '\\"')
                  .replace(/\n/g, '\\n')
                  .replace(/\r/g, '\\r')
                  .replace(/\t/g, '\\t')
                  .replace(/[\x00-\x1f]/g, function(ch) {
                      return "\\u" + ("0000" + ch.charCodeAt(0).toString(16)).slice(-4);
                  });
    },

    // THE 100% SECURE MODERN FOLDER PICKER
    selectScriptFolderSecure: function() {
        try {
            // File সিলেক্ট করতে বলার কারণে এটি সবসময় মডার্ন এক্সপ্লোরার ওপেন করবে।
            var f = File.openDialog("Select ANY script inside the folder you want to add", "Script Files:*.jsx;*.js;*.jsxbin;*.vbs;*.scpt");
            if (f) {
                // fsName is already decoded text, decodeURI is only for absoluteURI
                return f.parent.fsName;
            }
            return "";
        } catch(e) {
            return "";
        }
    },

    getDefaultScriptFolder: function() {
        try {
            var appPath = decodeURI(app.path);
            var locale = app.locale;
            var isMac = $.os.match(/Macintosh/i);
            var presetsDir = isMac ? "/Presets.localized/" : "/Presets/";
            
            var scriptFolder = new Folder(appPath + presetsDir + locale + "/Scripts");
            if (scriptFolder.exists) {
                return scriptFolder.fsName;
            }
            
            var basePresetFolder = new Folder(appPath + presetsDir);
            if (basePresetFolder.exists) {
                var subFolders = basePresetFolder.getFiles();
                for (var i = 0; i < subFolders.length; i++) {
                    if (subFolders[i] instanceof Folder) {
                        var fallbackScriptFolder = new Folder(subFolders[i].absoluteURI + "/Scripts");
                        if (fallbackScriptFolder.exists) {
                            return fallbackScriptFolder.fsName;
                        }
                    }
                }
            }
            return "";
        } catch (e) {
            return "Error: " + e.message;
        }
    },

    scanFolders: function(pathsStr) {
        try {
            if (!pathsStr || pathsStr === "") return "[]";
            var paths = pathsStr.split("|||");
            var data = [];
            for (var i = 0; i < paths.length; i++) {
                var f = new Folder(paths[i]);
                if (f.exists) {
                    var nodeStr = this.buildNode(f, 0);
                    if (nodeStr !== "null") {
                        data.push(nodeStr);
                    }
                }
            }
            return "[" + data.join(",") + "]";
        } catch (e) {
            return "Error: " + e.message;
        }
    },

    buildNode: function(folder, depth) {
        if (depth > 5) return "null"; // Safety depth limit
        
        var children = [];
        // Optimized scanning: Only get folders and script files
        var files = folder.getFiles(function(f) {
            if (f instanceof Folder) return f.name.charAt(0) !== ".";
            var ext = f.name.substring(f.name.lastIndexOf(".") + 1).toLowerCase();
            return (ext === "jsx" || ext === "js" || ext === "jsxbin");
        });

        if (files) {
            for (var i = 0; i < files.length; i++) {
                var f = files[i];
                if (f instanceof Folder) {
                    var sub = this.buildNode(f, depth + 1);
                    if (sub !== "null") {
                        children.push(sub);
                    }
                } else {
                    children.push('{"name": "' + this.escapeStr(File.decode(f.name)) + '", "type": "script", "path": "' + this.escapeStr(f.fsName) + '"}');
                }
            }
        }
        if (children.length > 0) {
            return '{"name": "' + this.escapeStr(File.decode(folder.name)) + '", "type": "folder", "path": "' + this.escapeStr(folder.fsName) + '", "children": [' + children.join(",") + ']}';
        }
        return "null";
    },

    runScript: function(path) {
        try {
            var file = new File(path);
            if (file.exists) {
                $.evalFile(file);
                return "Success";
            }
            return "Error: File not found.";
        } catch (e) {
            return "Error: " + e.message;
        }
    }
};}
