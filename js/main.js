/**
 * main.js - Mitraphix Script Launcher v1.4.5
 * Premium UI + Stable Engine + Complete Feature Set
 */

var csInterface = new CSInterface();
var scriptListData = [];
var savedFolders = [], scriptShortcuts = {}, expandedState = {};
var isInitialized = false;
var activeScriptForShortcut = null;
var tempShortcut = "";
var folderContextTarget = "";

// 1. DATA STORAGE (Ultra-Stable Hybrid with Emergency Backups)
var DataStore = (function() {
    var fs = null, path = null, storageFile = null;
    try {
        if (typeof require !== 'undefined') {
            fs = require('fs'); path = require('path');
            var userData = csInterface.getSystemPath(SystemPath.USER_DATA);
            if (userData) {
                var storageDir = path.join(userData, "Mitraphix_Script_Launcher");
                if (!fs.existsSync(storageDir)) fs.mkdirSync(storageDir, { recursive: true });
                storageFile = path.join(storageDir, "storage.json");
            }
        }
    } catch(e) { fs = null; }

    return {
        save: function(data, allowEmpty) {
            if (!data) return;
            
            // Watchdog: Prevent saving empty data over a populated store (unless explicitly allowed)
            var previous = this.load();
            if (!allowEmpty && previous && previous.folders && previous.folders.length > 0 && (!data.folders || data.folders.length === 0)) {
                console.error("Watchdog: Prevented accidental empty save.");
                if (fs && storageFile) {
                    try { fs.writeFileSync(storageFile + ".emergency", JSON.stringify(previous, null, 4), 'utf8'); } catch(err){}
                }
                return;
            }

            localStorage.setItem('mitraphix_storage_backup', JSON.stringify(data));
            
            if (fs && storageFile) {
                try {
                    var dataStr = JSON.stringify(data, null, 4);
                    if (fs.existsSync(storageFile)) {
                        fs.copyFileSync(storageFile, storageFile + ".bak");
                    }
                    fs.writeFileSync(storageFile, dataStr, 'utf8');
                } catch(e) { console.error("File save failed:", e); }
            }
        },
        load: function() {
            var data = null;
            if (fs && storageFile && fs.existsSync(storageFile)) {
                try { 
                    var content = fs.readFileSync(storageFile, 'utf8');
                    if (content) data = JSON.parse(content);
                } catch(e){
                    try { // Try backup if main fails
                        if (fs.existsSync(storageFile + ".bak")) {
                            data = JSON.parse(fs.readFileSync(storageFile + ".bak", 'utf8'));
                        }
                    } catch(err){}
                }
            }
            if (!data) {
                try { data = JSON.parse(localStorage.getItem('mitraphix_storage_backup')); } catch(e){}
            }
            return data || { folders: [], shortcuts: {}, expanded: {} };
        }
    };
})();

// 2. INITIALIZATION
window.addEventListener('load', init);
if (document.readyState === "complete") init();

function init() {
    if (isInitialized) return;
    isInitialized = true;

    // Blur search on window visibility change to prevent accidental shortcuts
    csInterface.addEventListener("com.adobe.csxs.events.WindowVisibilityChanged", function(e) {
        setTimeout(function() {
            var searchInput = document.getElementById('search');
            if (searchInput) searchInput.blur();
            window.focus();
        }, 50);
    });

    var settings = DataStore.load();
    savedFolders = settings.folders || [];
    scriptShortcuts = settings.shortcuts || {};
    expandedState = settings.expanded || {};

    setupUIEvents();

    // Default folder recovery
    if (savedFolders.length === 0) {
        recoverDefaultFolder();
    } else {
        loadScripts();
    }
    
    // Global Context Menu Prevention
    window.addEventListener('contextmenu', function(e) { e.preventDefault(); });
}

function recoverDefaultFolder() {
    csInterface.evalScript('MitraphixBackend.getDefaultScriptFolder()', function(defPath) {
        if (defPath && defPath !== "" && defPath.indexOf("Error") === -1) {
            var cleanPath = defPath.replace(/\\/g, "/");
            if (cleanPath.endsWith("/")) cleanPath = cleanPath.slice(0, -1);
            
            var isDuplicate = savedFolders.some(function(f) {
                return f.toLowerCase() === cleanPath.toLowerCase();
            });

            if (!isDuplicate) {
                savedFolders.push(cleanPath);
                saveAllSettings();
                loadScripts();
            }
        } else if (savedFolders.length === 0) {
            loadScripts();
        }
    });
}

function escapeForEval(str) {
    if (!str) return "";
    return str.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/'/g, "\\'").replace(/\n/g, '\\n').replace(/\r/g, '\\r').replace(/\t/g, '\\t');
}

function saveAllSettings(allowEmpty) {
    DataStore.save({ folders: savedFolders, shortcuts: scriptShortcuts, expanded: expandedState }, allowEmpty);
}

// 3. UI EVENTS & LOGIC
function setupUIEvents() {
    // Add Folder
    document.getElementById('add-folder-btn').onclick = function() {
        csInterface.evalScript('MitraphixBackend.selectScriptFolderSecure()', function(path) {
            if (path && path !== "" && path !== "null") {
                var cleanPath = path.replace(/\\/g, "/");
                if (cleanPath.endsWith("/")) cleanPath = cleanPath.slice(0, -1);

                var isDuplicate = savedFolders.some(function(f) {
                    return f.toLowerCase() === cleanPath.toLowerCase();
                });

                if (!isDuplicate) {
                    savedFolders.push(cleanPath);
                    saveAllSettings();
                    loadScripts();
                    showToast("Folder added");
                } else {
                    showToast("Folder already exists");
                }
            }
        });
    };

    // Refresh
    document.getElementById('refresh-btn').onclick = function() { 
        loadScripts(); 
        showToast("Scripts Refreshed"); 
    };

    // Search
    document.getElementById('search').oninput = function() {
        var query = this.value.toLowerCase();
        renderTree(filterData(scriptListData, query), query.length > 0);
    };

    // Main Menu
    var menuBtn = document.getElementById('menu-btn');
    var dropdown = document.getElementById('dropdown-menu');
    if (menuBtn) menuBtn.onclick = function(e) {
        e.stopPropagation();
        dropdown.classList.toggle('hidden');
    };
    
    // About
    document.getElementById('about-action').onclick = function() {
        document.getElementById('about-modal').classList.remove('hidden');
        dropdown.classList.add('hidden');
    };
    document.getElementById('about-close-btn').onclick = function() {
        document.getElementById('about-modal').classList.add('hidden');
    };

    // Reset
    document.getElementById('reset-action').onclick = function() {
        document.getElementById('reset-modal').classList.remove('hidden');
        dropdown.classList.add('hidden');
    };
    document.getElementById('reset-cancel').onclick = function() {
        document.getElementById('reset-modal').classList.add('hidden');
    };
    document.getElementById('reset-confirm').onclick = function() {
        savedFolders = []; scriptShortcuts = {}; expandedState = {};
        saveAllSettings(true); // Allow empty save for explicit reset
        document.getElementById('reset-modal').classList.add('hidden');
        showToast("Settings reset");
        recoverDefaultFolder(); 
    };

    // Shortcut Manager
    document.getElementById('shortcut-manager-action').onclick = function() {
        openShortcutManager();
        dropdown.classList.add('hidden');
    };

    // Global Click Handler (Hide menus/modals)
    document.onclick = function(e) {
        if (!dropdown.classList.contains('hidden')) dropdown.classList.add('hidden');
        var folderMenu = document.getElementById('folder-context-menu');
        if (folderMenu && !folderMenu.classList.contains('hidden')) folderMenu.classList.add('hidden');
        
        if (e.target.classList.contains('modal-overlay')) {
            e.target.classList.add('hidden');
        }
    };

    // Shortcut Modal Events
    setupShortcutModalListeners();
    
    // Global Shortcut Listener
    window.addEventListener("keydown", handleGlobalShortcuts);
}

// 4. RENDERING LOGIC
function loadScripts() {
    var container = document.getElementById('file-tree');
    if (!container) return;
    
    if (savedFolders.length === 0) {
        container.innerHTML = "<div class='hint-text' style='padding:20px;'>Click folder icon to add scripts.</div>";
        return;
    }

    var safePathsStr = escapeForEval(savedFolders.join("|||"));
    csInterface.evalScript("MitraphixBackend.scanFolders('" + safePathsStr + "')", function(result) {
        if (result && result.indexOf("Error") === -1) {
            try {
                scriptListData = JSON.parse(result);
                var query = document.getElementById('search').value.toLowerCase();
                renderTree(filterData(scriptListData, query), query.length > 0);
            } catch(e){ console.error("Parse Error:", e); }
        } else {
            container.innerHTML = "<div class='hint-text' style='padding:20px; color:var(--danger);'>Error scanning folders.</div>";
        }
    });
}

function renderTree(data, isSearching) {
    var container = document.getElementById('file-tree');
    if (!container) return;
    container.innerHTML = "";

    if (data.length === 0 && isSearching) {
        container.innerHTML = "<div class='hint-text' style='padding:20px;'>No scripts found.</div>";
        return;
    }

    function buildUI(nodes, parentElement) {
        var ul = document.createElement('ul');
        nodes.forEach(function(node) {
            var li = document.createElement('li');
            var isFolder = node.type === 'folder';
            li.className = isFolder ? 'folder' : 'script';
            
            var content = document.createElement('div');
            content.className = 'item-content';
            
            var text = document.createElement('span');
            text.className = 'label';
            var isExpanded = expandedState[node.path] || isSearching;
            text.textContent = (isFolder ? (isExpanded ? "▾ " : "▸ ") : "") + node.name;

            content.appendChild(text);

            // Add shortcut badge if exists
            if (!isFolder && scriptShortcuts[node.path]) {
                var badge = document.createElement('span');
                badge.className = 'shortcut-badge';
                badge.textContent = scriptShortcuts[node.path].replace('CTRL', (navigator.platform.indexOf('Mac') > -1 ? '⌘' : 'Ctrl'));
                content.appendChild(badge);
            }

            if (isFolder) {
                li.classList.add('folder');
                if (expandedState[node.path] || isSearching) {
                    li.classList.add('expanded');
                }
                
                content.onclick = function(e) {
                    e.stopPropagation();
                    if (isSearching) return; // Prevent expansion toggling during search

                    var parentLi = this.parentElement;
                    var isExpanded = !parentLi.classList.contains('expanded');
                    
                    if (isExpanded) {
                        parentLi.classList.add('expanded');
                        text.textContent = "▾ " + node.name;
                        expandedState[node.path] = true;
                    } else {
                        parentLi.classList.remove('expanded');
                        text.textContent = "▸ " + node.name;
                        delete expandedState[node.path];
                    }
                    saveAllSettings();
                };
                
                content.oncontextmenu = function(e) {
                    e.preventDefault(); e.stopPropagation();
                    showFolderContextMenu(e, node.path);
                };
            } else {
                li.classList.add('script');
                content.onclick = function() {
                    var safePath = escapeForEval(node.path);
                    csInterface.evalScript("MitraphixBackend.runScript('" + safePath + "')");
                };
                content.oncontextmenu = function(e) {
                    e.preventDefault(); e.stopPropagation();
                    openShortcutModal(node);
                };
            }
            
            li.appendChild(content);

            if (node.children && node.children.length > 0) {
                buildUI(node.children, li);
            }
            ul.appendChild(li);
        });
        parentElement.appendChild(ul);
    }

    buildUI(data, container);
}

function filterData(data, query) {
    if (!query) return data;
    var result = [];
    data.forEach(function(item) {
        if (item.type === 'folder') {
            var filteredChildren = filterData(item.children || [], query);
            if (filteredChildren.length > 0 || item.name.toLowerCase().indexOf(query) !== -1) {
                var folderCopy = JSON.parse(JSON.stringify(item));
                folderCopy.children = filteredChildren;
                result.push(folderCopy);
            }
        } else if (item.name.toLowerCase().indexOf(query) !== -1) {
            result.push(item);
        }
    });
    return result;
}

// 5. SHORTCUTS & MODALS
function handleGlobalShortcuts(e) {
    var openModals = document.querySelectorAll('.modal-overlay:not(.hidden)');
    if (openModals.length > 0) return;

    var activeEl = document.activeElement;
    var isTyping = activeEl && (activeEl.tagName === "INPUT" || activeEl.tagName === "TEXTAREA");
    var hasModifier = (e.ctrlKey || e.altKey || e.metaKey);
    var isFunctionKey = (e.key && e.key.length > 1 && e.key.startsWith("F"));

    // BLOCK shortcuts ONLY when typing in the search bar (or any input)
    // Shift is allowed for typing, but Ctrl/Alt/Meta bypass the block
    if (isTyping && !hasModifier && !isFunctionKey) {
        if (e.key.toUpperCase() === "ESCAPE") {
            activeEl.value = "";
            activeEl.blur();
            // Dispatch input event to refresh list (clear search filtering)
            var event = new Event('input', { bubbles: true });
            activeEl.dispatchEvent(event);
        }
        return; 
    }

    var keys = [];
    if (e.ctrlKey || e.metaKey) keys.push("CTRL");
    if (e.altKey) keys.push("ALT");
    if (e.shiftKey) keys.push("SHIFT");
    
    var key = e.key.toUpperCase();
    if (["CONTROL", "ALT", "SHIFT", "META", "ESCAPE", "ENTER", " "].indexOf(key) === -1 && key.trim() !== "") {
        keys.push(key);
        var combo = keys.join("+");

        for (var path in scriptShortcuts) {
            if (scriptShortcuts[path] === combo) {
                e.preventDefault();
                e.stopPropagation();
                csInterface.evalScript("MitraphixBackend.runScript('" + escapeForEval(path) + "')");
                return;
            }
        }
    }
}

function openShortcutModal(node) {
    activeScriptForShortcut = node;
    tempShortcut = scriptShortcuts[node.path] || "";
    document.getElementById('modal-title').textContent = "Set Shortcut: " + node.name;
    document.getElementById('shortcut-input').textContent = tempShortcut || "Press keys now...";
    document.getElementById('shortcut-modal').classList.remove('hidden');
}

function setupShortcutModalListeners() {
    window.addEventListener("keydown", function(e) {
        var modal = document.getElementById('shortcut-modal');
        if (modal.classList.contains('hidden')) return;
        
        var key = e.key.toUpperCase();
        if (key === "ESCAPE") {
            e.preventDefault();
            modal.classList.add('hidden');
            return;
        }
        if (key === "ENTER") {
            e.preventDefault();
            document.getElementById('btn-save').click();
            return;
        }
        
        e.preventDefault();
        var keys = [];
        if (e.ctrlKey || e.metaKey) keys.push("CTRL");
        if (e.altKey) keys.push("ALT");
        if (e.shiftKey) keys.push("SHIFT");
        if (["CONTROL", "ALT", "SHIFT", "META", "ESCAPE", "ENTER", "TAB", " "].indexOf(key) === -1 && key.trim() !== "") {
            keys.push(key);
            tempShortcut = keys.join("+");
            document.getElementById('shortcut-input').textContent = tempShortcut;
        }
    });

    document.getElementById('btn-save').onclick = function() {
        if (activeScriptForShortcut && tempShortcut) {
            // Check for conflict
            var conflictPath = null;
            for (var p in scriptShortcuts) {
                if (scriptShortcuts[p] === tempShortcut && p !== activeScriptForShortcut.path) {
                    conflictPath = p; break;
                }
            }

            if (conflictPath) {
                var conflictMsg = document.getElementById('conflict-msg');
                conflictMsg.textContent = "Conflict with '" + conflictPath.split(/[\\\/]/).pop() + "'. Overwrite?";
                document.getElementById('conflict-modal').classList.remove('hidden');
                document.getElementById('conflict-confirm').onclick = function() {
                    delete scriptShortcuts[conflictPath];
                    scriptShortcuts[activeScriptForShortcut.path] = tempShortcut;
                    saveAllSettings();
                    loadScripts();
                    if (!document.getElementById('shortcut-manager-modal').classList.contains('hidden')) {
                        openShortcutManager();
                    }
                    document.getElementById('conflict-modal').classList.add('hidden');
                    document.getElementById('shortcut-modal').classList.add('hidden');
                };
                document.getElementById('conflict-cancel').onclick = function() {
                    document.getElementById('conflict-modal').classList.add('hidden');
                };
            } else {
                scriptShortcuts[activeScriptForShortcut.path] = tempShortcut;
                saveAllSettings();
                loadScripts();
                if (!document.getElementById('shortcut-manager-modal').classList.contains('hidden')) {
                    openShortcutManager();
                }
                document.getElementById('shortcut-modal').classList.add('hidden');
            }
        }
    };

    document.getElementById('btn-clear').onclick = function() {
        if (activeScriptForShortcut) {
            delete scriptShortcuts[activeScriptForShortcut.path];
            saveAllSettings();
            loadScripts();
            if (!document.getElementById('shortcut-manager-modal').classList.contains('hidden')) {
                openShortcutManager();
            }
        }
        document.getElementById('shortcut-modal').classList.add('hidden');
    };
    
    document.getElementById('btn-cancel').onclick = function() {
        document.getElementById('shortcut-modal').classList.add('hidden');
    };
}

function showFolderContextMenu(e, path) {
    folderContextTarget = path;
    var menu = document.getElementById('folder-context-menu');
    menu.style.left = e.clientX + "px";
    menu.style.top = e.clientY + "px";
    menu.classList.remove('hidden');

    document.getElementById('remove-folder-action').onclick = function() {
        document.getElementById('folder-delete-modal').classList.remove('hidden');
        menu.classList.add('hidden');
    };
}

// Folder Removal
document.getElementById('confirm-folder-delete').onclick = function() {
    savedFolders = savedFolders.filter(function(f) {
        var cleanF = f.replace(/\\/g, "/").toLowerCase();
        var cleanTarget = folderContextTarget.replace(/\\/g, "/").toLowerCase();
        return cleanF !== cleanTarget;
    });
    saveAllSettings(true); // Allow empty save if all folders are removed
    document.getElementById('folder-delete-modal').classList.add('hidden');
    loadScripts();
    showToast("Folder removed");
};
document.getElementById('cancel-folder-delete').onclick = function() {
    document.getElementById('folder-delete-modal').classList.add('hidden');
};

// Shortcut Manager List
function openShortcutManager() {
    var body = document.getElementById('shortcut-list-body');
    body.innerHTML = "";
    var hasShortcuts = false;
    for (var path in scriptShortcuts) {
        hasShortcuts = true;
        var row = document.createElement('tr');
        var nameCell = document.createElement('td');
        nameCell.textContent = path.split(/[\\\/]/).pop();
        var shortcutCell = document.createElement('td');
        shortcutCell.innerHTML = "<span class='shortcut-badge'>" + scriptShortcuts[path] + "</span>";
        var actionCell = document.createElement('td');
        actionCell.className = "action-btns";
        
        var editBtn = document.createElement('button');
        editBtn.className = "action-btn";
        editBtn.textContent = "Edit";
        (function(p) {
            editBtn.onclick = function() { modifyShortcutInManager(p); };
        })(path);

        var delBtn = document.createElement('button');
        delBtn.className = "action-btn del";
        delBtn.textContent = "Delete";
        (function(p) {
            delBtn.onclick = function() {
                var deleteModal = document.getElementById('delete-confirm-modal');
                var deleteMsg = document.getElementById('delete-msg');
                deleteMsg.textContent = "Are you sure you want to remove the shortcut for '" + p.split(/[\\\/]/).pop() + "'?";
                deleteModal.classList.remove('hidden');
                
                document.getElementById('confirm-delete').onclick = function() {
                    delete scriptShortcuts[p];
                    saveAllSettings();
                    openShortcutManager();
                    loadScripts();
                    deleteModal.classList.add('hidden');
                };
                document.getElementById('cancel-delete').onclick = function() {
                    deleteModal.classList.add('hidden');
                };
            };
        })(path);
        
        actionCell.appendChild(editBtn);
        actionCell.appendChild(delBtn);
        row.appendChild(nameCell);
        row.appendChild(shortcutCell);
        row.appendChild(actionCell);
        body.appendChild(row);
    }
    
    if (!hasShortcuts) {
        body.innerHTML = "<tr><td colspan='3' style='text-align:center; padding:20px; color:#666;'>No shortcuts set.</td></tr>";
    }
    
    document.getElementById('shortcut-manager-modal').classList.remove('hidden');
}

function modifyShortcutInManager(path) {
    var node = findNodeByPath(scriptListData, path);
    if (node) {
        openShortcutModal(node);
    } else {
        openShortcutModal({ name: path.split(/[\\\/]/).pop(), path: path });
    }
}

function findNodeByPath(data, targetPath) {
    for (var i = 0; i < data.length; i++) {
        var node = data[i];
        if (node.path === targetPath) return node;
        if (node.children) {
            var found = findNodeByPath(node.children, targetPath);
            if (found) return found;
        }
    }
    return null;
}

// 6. TOAST SYSTEM
var toastQueue = [];
function showToast(message) {
    var container = document.getElementById('toast-container');
    if (!container) return;

    if (toastQueue.indexOf(message) !== -1) return;
    toastQueue.push(message);

    var toast = document.createElement('div');
    toast.className = 'toast show';
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(function() {
        toast.classList.remove('show');
        setTimeout(function() {
            if (toast.parentNode) container.removeChild(toast);
            var idx = toastQueue.indexOf(message);
            if (idx !== -1) toastQueue.splice(idx, 1);
        }, 500);
    }, 2500);
}

// Helper to open links with multiple fallbacks
window.openLink = function(url) {
    try {
        if (window.cep && window.cep.util && window.cep.util.openURLInDefaultBrowser) {
            window.cep.util.openURLInDefaultBrowser(url);
        } else if (csInterface && csInterface.openURLInDefaultBrowser) {
            csInterface.openURLInDefaultBrowser(url);
        } else if (typeof require !== 'undefined') {
            var cp = require('child_process');
            var cmd = process.platform === 'win32' ? 'start "" "' + url + '"' : 'open "' + url + '"';
            cp.exec(cmd);
        } else {
            window.open(url, '_blank');
        }
    } catch (e) {
        console.error("Failed to open link:", e);
        window.open(url, '_blank');
    }
};
