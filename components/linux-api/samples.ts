// The page's code samples. Each line names the part of the machine's life it
// belongs to, so the hero can light it up as the machine goes through it.
export type Step = 'start' | 'run' | 'delete';
export type SampleLine = { text: string; step?: Step };
export type Sample = { id: string; name: string; lines: SampleLine[] };

const lines = (step: Step | undefined, block: string): SampleLine[] =>
  block.split('\n').map((text) => ({ text, step }));

const PYTHON: SampleLine[] = [
  ...lines(
    undefined,
    `import os, time, requests

API = "https://api.cyqle.in/v1/sessions"
http = requests.Session()
http.headers["X-API-Key"] = os.environ["CYQLE_KEY"]
`,
  ),
  ...lines(
    'start',
    `started = http.post(API, json={})
started.raise_for_status()
url = f"{API}/{started.json()['data']['id']}"`,
  ),
  ...lines(undefined, 'try:'),
  ...lines(
    'start',
    `    while http.get(url).json()["data"]["status"] != "RUNNING":
        time.sleep(2)`,
  ),
  ...lines(
    'run',
    `    job = http.post(url + "/exec",
                    json={"command": "python3 --version"})
    print(job.json()["data"]["stdout"])`,
  ),
  ...lines(undefined, 'finally:'),
  ...lines('delete', '    http.delete(url)'),
];

const NODE: SampleLine[] = [
  ...lines(
    undefined,
    `const api = async (method, path = "", body) => {
  const res = await fetch("https://api.cyqle.in/v1/sessions" + path, {
    method,
    headers: { "X-API-Key": process.env.CYQLE_KEY,
               "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  if (!res.ok) throw new Error(res.status + " " + (await res.text()));
  return (await res.json()).data;
};
`,
  ),
  ...lines('start', 'const { id } = await api("POST", "", {});'),
  ...lines(undefined, 'try {'),
  ...lines(
    'start',
    `  while ((await api("GET", "/" + id)).status !== "RUNNING")
    await new Promise((done) => setTimeout(done, 2000));`,
  ),
  ...lines(
    'run',
    `  const job = await api("POST", \`/\${id}/exec\`,
                        { command: "python3 --version" });
  console.log(job.stdout);`,
  ),
  ...lines(undefined, '} finally {'),
  ...lines('delete', '  await api("DELETE", "/" + id);'),
  ...lines(undefined, '}'),
];

const BASH: SampleLine[] = [
  ...lines(
    undefined,
    `#!/usr/bin/env bash
set -euo pipefail
API="https://api.cyqle.in/v1/sessions"
KEY="X-API-Key: $CYQLE_KEY"
JSON="Content-Type: application/json"
`,
  ),
  ...lines(
    'start',
    `ID=$(curl -fsS -X POST "$API" -H "$KEY" -H "$JSON" \\
  -d '{}' | jq -er .data.id)`,
  ),
  ...lines('delete', `trap 'curl -fsS -X DELETE "$API/$ID" -H "$KEY" >/dev/null' EXIT`),
  ...lines(
    'start',
    `while true; do
  STATUS=$(curl -fsS "$API/$ID" -H "$KEY" | jq -er .data.status)
  [ "$STATUS" = RUNNING ] && break
  sleep 2
done`,
  ),
  ...lines(
    'run',
    `curl -fsS "$API/$ID/exec" -H "$KEY" -H "$JSON" \\
  -d '{"command": "python3 --version"}' | jq -r .data.stdout`,
  ),
];

export const SAMPLES: Sample[] = [
  { id: 'python', name: 'Python', lines: PYTHON },
  { id: 'node', name: 'Node.js', lines: NODE },
  { id: 'bash', name: 'curl', lines: BASH },
];

export const sampleText = (sample: Sample) => sample.lines.map((line) => line.text).join('\n');

const API = 'https://api.cyqle.in/v1/sessions';
const FROM_SETTINGS = "{{ $('Settings').first().json";
const MACHINE = `${API}/{{ $('Start machine').first().json.data.id }}`;

const http = (name: string, x: number, y: number, method: string, url: string, body?: string) => ({
  name,
  type: 'n8n-nodes-base.httpRequest',
  typeVersion: 4.2,
  position: [x, y],
  parameters: {
    method,
    url,
    sendHeaders: true,
    headerParameters: {
      parameters: [{ name: 'X-API-Key', value: `=${FROM_SETTINGS}.apiKey }}` }],
    },
    ...(body && { sendBody: true, specifyBody: 'json', jsonBody: body }),
    options: {},
  },
});

const to = (node: string) => [{ node, type: 'main', index: 0 }];

// Pasting this JSON on an n8n canvas creates the nodes.
export const N8N_NODES: Array<{ name: string; step?: Step }> = [
  { name: 'Settings' },
  { name: 'Start machine', step: 'start' },
  { name: 'Wait until running', step: 'start' },
  { name: 'Run command', step: 'run' },
  { name: 'Delete machine', step: 'delete' },
];

export const N8N_WORKFLOW = JSON.stringify(
  {
    nodes: [
      {
        name: 'Start here',
        type: 'n8n-nodes-base.manualTrigger',
        typeVersion: 1,
        position: [0, 0],
        parameters: {},
      },
      {
        name: 'Settings',
        type: 'n8n-nodes-base.set',
        typeVersion: 3.4,
        position: [200, 0],
        parameters: {
          assignments: {
            assignments: [
              { id: 'key', name: 'apiKey', type: 'string', value: 'YOUR_API_KEY' },
              { id: 'cmd', name: 'command', type: 'string', value: 'python3 --version' },
            ],
          },
          options: {},
        },
      },
      http('Start machine', 400, 0, 'POST', API, '{}'),
      http('Check machine', 600, 0, 'GET', `=${MACHINE}`),
      {
        name: 'Running?',
        type: 'n8n-nodes-base.if',
        typeVersion: 2,
        position: [800, 0],
        parameters: {
          conditions: {
            options: { caseSensitive: true, leftValue: '', typeValidation: 'strict' },
            combinator: 'and',
            conditions: [
              {
                id: 'running',
                leftValue: '={{ $json.data.status }}',
                rightValue: 'RUNNING',
                operator: { type: 'string', operation: 'equals' },
              },
            ],
          },
          options: {},
        },
      },
      {
        name: 'Wait 2 seconds',
        type: 'n8n-nodes-base.wait',
        typeVersion: 1.1,
        position: [800, 200],
        webhookId: 'cyqle-wait',
        parameters: { amount: 2, unit: 'seconds' },
      },
      {
        // A failed command must still reach the delete step.
        ...http(
          'Run command',
          1000,
          0,
          'POST',
          `=${MACHINE}/exec`,
          `={{ JSON.stringify({ command: $('Settings').first().json.command }) }}`,
        ),
        onError: 'continueRegularOutput',
      },
      http('Delete machine', 1200, 0, 'DELETE', `=${MACHINE}`),
    ],
    connections: {
      'Start here': { main: [to('Settings')] },
      Settings: { main: [to('Start machine')] },
      'Start machine': { main: [to('Check machine')] },
      'Check machine': { main: [to('Running?')] },
      'Running?': { main: [to('Run command'), to('Wait 2 seconds')] },
      'Wait 2 seconds': { main: [to('Check machine')] },
      'Run command': { main: [to('Delete machine')] },
    },
  },
  null,
  2,
);
