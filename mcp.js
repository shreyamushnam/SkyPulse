const fs = require('fs');
const dns = require('dns');
if (dns.setDefaultResultOrder) {
  dns.setDefaultResultOrder('ipv4first');
}

const MCP_URL = 'https://mcp.unframer.co/mcp?id=b61de57a8b0538378dabd969ec355ed48241016ad9e0a3ba7d528c26d80e6094&secret=mEcf3GYBodCcVdfKvvCAYbKrqT3Y2ZQg';

async function callTool(toolName, args = {}) {
  const res = await fetch(MCP_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json, text/event-stream'
    },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: Date.now(),
      method: 'tools/call',
      params: {
        name: toolName,
        arguments: args
      }
    })
  });

  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch (e) {
    const lines = text.split('\n');
    for (const line of lines) {
      if (line.startsWith('data: ')) {
        try {
          data = JSON.parse(line.slice(6));
          break;
        } catch (err) {}
      }
    }
    if (!data) throw new Error(`Could not parse response: ${text.slice(0, 300)}`);
  }

  if (data.error) {
    throw new Error(`MCP Error: ${JSON.stringify(data.error)}`);
  }
  return data.result;
}

module.exports = { callTool, MCP_URL };

if (require.main === module) {
  const args = process.argv.slice(2);
  const command = args[0];

  if (!command) {
    console.log(`
Usage:
  node mcp.js <toolName> [key=value] [--save=path]
  node mcp.js push [file]           # Pushes code file back to Framer
  node mcp.js pull                  # Pulls latest code file from Framer

Examples:
  node mcp.js getProjectXml
  node mcp.js getNodeXml nodeId=augiA20Il
  node mcp.js push SkyPulseWebsite.tsx
`);
    process.exit(0);
  }

  if (command === 'push') {
    const filePath = args[1] || 'SkyPulseWebsite.tsx';
    const codeFileId = 't6o2fEe';
    const content = fs.readFileSync(filePath, 'utf8');
    console.log(`Pushing ${filePath} (${content.length} chars) to Framer code file ${codeFileId}...`);
    callTool('updateCodeFile', { codeFileId, content })
      .then(res => {
        console.log('Successfully pushed to Framer!');
        console.log(res);
      })
      .catch(err => {
        console.error('Push failed:', err);
        process.exit(1);
      });
  } else if (command === 'pull') {
    const codeFileId = 't6o2fEe';
    const targetPath = args[1] || 'SkyPulseWebsite.tsx';
    console.log(`Pulling latest code file ${codeFileId} from Framer...`);
    callTool('readCodeFile', { codeFileId })
      .then(res => {
        let text = '';
        if (res.content && res.content[0] && res.content[0].text) {
          try {
            const parsed = JSON.parse(res.content[0].text);
            text = parsed.content || res.content[0].text;
          } catch (e) {
            text = res.content[0].text;
          }
        } else {
          text = JSON.stringify(res, null, 2);
        }
        fs.writeFileSync(targetPath, text, 'utf8');
        console.log(`Successfully pulled and saved to ${targetPath} (${text.length} chars)!`);
      })
      .catch(err => {
        console.error('Pull failed:', err);
        process.exit(1);
      });
  } else {
    let toolArgs = {};
    let savePath = null;

    for (let i = 1; i < args.length; i++) {
      const a = args[i];
      if (a.startsWith('--save=')) {
        savePath = a.slice(7);
      } else if (a.startsWith('{')) {
        toolArgs = JSON.parse(a);
      } else if (a.includes('=')) {
        const [k, ...v] = a.split('=');
        toolArgs[k] = v.join('=');
      }
    }

    callTool(command, toolArgs)
      .then(res => {
        let out = '';
        if (res.content && res.content[0] && res.content[0].text) {
          out = res.content[0].text;
        } else {
          out = JSON.stringify(res, null, 2);
        }
        if (savePath) {
          fs.writeFileSync(savePath, out, 'utf8');
          console.log(`Saved to ${savePath} (${out.length} chars)`);
        } else {
          console.log(out);
        }
      })
      .catch(err => {
        console.error('Failed:', err);
        process.exit(1);
      });
  }
}
