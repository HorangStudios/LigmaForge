const { autoUpdater } = require("electron-updater");
const { app, BrowserWindow, ipcMain, shell, dialog } = require("electron");
const { McpServer } = require("@modelcontextprotocol/sdk/server/mcp.js");
const { StreamableHTTPServerTransport } = require("@modelcontextprotocol/sdk/server/streamableHttp.js");
const { z } = require("zod");
const express = require("express");
const path = require('node:path');
const fs = require('node:fs');

var mcpHttpServer;
var mcpServer;
var mcpStarted = false;
var win;

async function startMCP() {
	if (mcpStarted) return;
	const guidePath = path.join(__dirname, "resources/editor-mcp.md");
	const readmeData = path.join(__dirname, "README.md");
	mcpServer = new McpServer({ name: "horanghill-editor", version: "1.0.0" });

	//editor documentation for agents
	mcpServer.registerResource(
		"workspace-guide",
		"horanghill://docs/workspace",
		{ title: "HorangHill Editor Workspace Guide", mimeType: "text/markdown" },
		async (uri) => ({
			contents: [{
				uri: uri.href,
				mimeType: "text/markdown",
				text: fs.readFileSync(guidePath, "utf8")
			}]
		})
	);

	//readme for agents
	mcpServer.registerResource(
		"workspace-readme",
		"horanghill://docs/readme",
		{ title: "HorangHill Editor README", mimeType: "text/markdown" },
		async (uri) => ({
			contents: [{
				uri: uri.href,
				mimeType: "text/markdown",
				text: fs.readFileSync(readmeData, "utf8")
			}]
		})
	);

	//workspace content listing
	mcpServer.tool(
		"getWorkspace",
		"Get current workspace data in JSON",
		{},
		async ({ code }) => {
			try {
				const result = await win.webContents.executeJavaScript("JSON.stringify(sceneSchematics)");
				return { content: [{ type: "text", text: String(result ?? "Executed successfully") }] };
			} catch (error) {
				return { isError: true, content: [{ type: "text", text: error.message }] };
			}
		}
	);

	//get workspace node reference
	mcpServer.tool(
		"workspaceNodesReference",
		"Get reference JSON for supported workspace elements. (tex=Base64Image)",
		{},
		async ({ code }) => {
			try {
				const result = await win.webContents.executeJavaScript("JSON.stringify(nodeTemplates)");
				return { content: [{ type: "text", text: String(result ?? "Executed successfully") }] };
			} catch (error) {
				return { isError: true, content: [{ type: "text", text: error.message }] };
			}
		}
	);

	//add Node
	mcpServer.tool(
		"appendNode",
		"Add node to workspace",
		{ data: z.string().describe(`JSON-stringified JavaScript object. Example: '{"type":"cube"}'`) },
		async ({ data }) => {
			try {
				const result = await win.webContents.executeJavaScript(`mcpAddNode(${data})`);
				return { content: [{ type: "text", text: String(result ?? "Executed successfully") }] };
			} catch (error) {
				return { isError: true, content: [{ type: "text", text: error.message }] };
			}
		}
	);

	//edit node
	mcpServer.tool(
		"editNode",
		"Edit existing node by UUID",
		{ data: z.string().describe(`JSON-stringified JavaScript object. Example: '{"type":"cube"}'`) },
		async ({ data }) => {
			try {
				const result = await win.webContents.executeJavaScript(`mcpUpdate(${data})`);
				return { content: [{ type: "text", text: String(result ?? "Executed successfully") }] };
			} catch (error) {
				return { isError: true, content: [{ type: "text", text: error.message }] };
			}
		}
	);

	//delete node
	mcpServer.tool(
		"deleteNode",
		"Delete node by UUID",
		{ data: z.string().describe(`UUID of node`) },
		async ({ data }) => {
			try {
				const result = await win.webContents.executeJavaScript(`mcpDelete("${data}")`);
				return { content: [{ type: "text", text: String(result ?? "Executed successfully") }] };
			} catch (error) {
				return { isError: true, content: [{ type: "text", text: error.message }] };
			}
		}
	);

	const expressApp = express();
	expressApp.use(express.json());
	expressApp.post("/mcp", async (req, res) => {
		const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
		try {
			await mcpServer.connect(transport);
			await transport.handleRequest(req, res, req.body);
		} catch (error) {
			console.error("[MCP] Request error:", error);
			if (!res.headersSent) res.status(500).json({ error: error.message });
		} finally {
			await transport.close().catch(() => { });
		}
	});

	mcpHttpServer = expressApp.listen(3210, "127.0.0.1");
	mcpStarted = true;
}

async function createWindow(args) {
	var urlstring = '';
	var winconfig = {
		backgroundColor: '#1d1d1d',
		autoHideMenuBar: true,
		icon: path.join(__dirname, './assets/icon.png'),
		webPreferences: { preload: path.join(__dirname, 'js/preload.js') }
	}

	if (args == "editor") {
		urlstring = `file://${path.join(__dirname, 'index.html')}`;
		winconfig.titleBarStyle = 'hidden';
		winconfig.width = 1000;
		winconfig.height = 600;
		winconfig.titleBarOverlay = {
			color: '#2d2d2d',
			symbolColor: '#ffffff',
			height: 44
		};
	} else if (Array.isArray(args) && args[0] && args[0].startsWith("horanghill://")) {
		const filePath = path.join(__dirname, './player/index.html');
		const gameId = new URLSearchParams(new URL(args[0]).search).get('id');
		urlstring = `file://${filePath}?id=${gameId}&online=true`;
		winconfig.width = 1000;
		winconfig.height = 600;
	} else {
		urlstring = `file://${path.join(__dirname, 'resources/splash.html')}`;
		winconfig.resizable = false;
		winconfig.width = 600;
		winconfig.height = 350;
	}

	win = new BrowserWindow(winconfig);
	win.loadURL(urlstring);
	win.webContents.on('did-finish-load', async () => { if (args == "editor") await startMCP() });
}

ipcMain.handle('redirect', async (event, url) => shell.openExternal(url));
ipcMain.handle('editor', async (event, url) => createWindow("editor"));

autoUpdater.autoDownload = true;
autoUpdater.autoInstallOnAppQuit = true;

autoUpdater.on("update-available", (info) => {
	console.log(`Update available. Current version ${app.getVersion()}`);
	if (win) win.webContents.send('updates', 'update_available');
});

autoUpdater.on("update-not-available", (info) => {
	console.log(`No update available. Current version ${app.getVersion()}`);
	if (win) win.webContents.send('updates', 'no_update_available');
});

autoUpdater.on("download-progress", (progress) => {
	console.log(`Downloading update: ${progress.percent.toFixed(1)}%`);
});

autoUpdater.on("update-downloaded", (info) => {
	console.log(`Update downloaded. Current version ${app.getVersion()}`);
	setTimeout(() => {
		autoUpdater.quitAndInstall(false, true);
	}, 1000);
});

if (process.defaultApp) {
	if (process.argv.length >= 2) {
		app.setAsDefaultProtocolClient('horanghill', process.execPath, [path.resolve(process.argv[1])]);
	}
} else {
	app.setAsDefaultProtocolClient('horanghill');
}

var gotLock = app.requestSingleInstanceLock();
if (!gotLock) app.quit();
else {
	app.on('second-instance', (event, commandLine) => {
		var protocolUrl = commandLine.find(arg => arg.startsWith('horanghill://'));
		if (protocolUrl && win) win.focus();
	});

	app.whenReady().then(() => {
		var args = [];

		if (app.isPackaged) {
			var protocolUrl = process.argv.find(arg => arg.startsWith('horanghill://'));
			if (protocolUrl) args = [protocolUrl];
		} else {
			args = process.argv.slice(2);
		}

		createWindow(args);

		if (app.isPackaged) {
			setTimeout(() => {
				console.log("Checking for updates...");

				autoUpdater.checkForUpdates().catch((error) => {
					console.error("Update check failed:", error);
				});
			}, 1000);
		} else {
			win.webContents.on('did-finish-load', () => {
				win.webContents.send('updates', 'no_update_available');
			});
		}
	});
}

app.on('window-all-closed', () => {
	if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
	if (BrowserWindow.getAllWindows().length === 0) createWindow([]);
});