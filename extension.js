const vscode = require("vscode");
const { estimateTokens, estimateCosts } = require("./pricing");

const PRO_URL = "https://soldevtools.sell.app/product/llm-api-cost-latency-prompt-routing-pro-toolkit-v10";

function getActiveText() {
  const editor = vscode.window.activeTextEditor;
  if (!editor) return "";
  const sel = editor.selection;
  if (sel && !sel.isEmpty) {
    return editor.document.getText(sel);
  }
  return editor.document.getText();
}

function activate(context) {
  const item = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
  item.command = "llmCostLens.showBreakdown";
  context.subscriptions.push(item);

  function refresh() {
    const text = getActiveText();
    if (!text) {
      item.hide();
      return;
    }
    const tokens = estimateTokens(text);
    const gpt4o = estimateCosts(tokens, 0)[0];
    item.text = `$(pulse) ~${tokens.toLocaleString()} tok ($${gpt4o.inputCost.toFixed(4)} GPT-4o)`;
    item.tooltip = "Click for full LLM API cost breakdown across GPT-4o, Claude, DeepSeek & Gemini";
    item.show();
  }

  const cmd = vscode.commands.registerCommand("llmCostLens.showBreakdown", async () => {
    const text = getActiveText();
    const tokens = estimateTokens(text);
    const rows = estimateCosts(tokens, 0.25);
    const items = rows.map((r) => ({
      label: `${r.name}: $${r.inputCost.toFixed(5)} input (~$${r.totalCost.toFixed(5)} w/ 25% output)`,
      description: `~${tokens.toLocaleString()} in / ${r.outTokens.toLocaleString()} out tokens`
    }));
    items.push({
      label: "$(rocket) Upgrade: Offline Log Auditor & Prompt-Routing Pro Toolkit ($19)",
      description: "Batch-audit real API logs & cut spend (PayPal / Crypto)",
      openPro: true
    });
    const picked = await vscode.window.showQuickPick(items, {
      title: `LLM Cost Breakdown (~${tokens.toLocaleString()} input tokens)`
    });
    if (picked && picked.openPro) {
      vscode.env.openExternal(vscode.Uri.parse(PRO_URL));
    }
  });

  context.subscriptions.push(
    cmd,
    vscode.window.onDidChangeActiveTextEditor(refresh),
    vscode.window.onDidChangeTextEditorSelection(refresh),
    vscode.workspace.onDidChangeTextDocument(refresh)
  );
  refresh();
}

function deactivate() {}

module.exports = { activate, deactivate };
