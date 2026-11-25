// The three versions of the install section. Each one calls `onCopy(details)`
// when the visitor copies the main install command (the conversion).

const ONE_LINER = 'curl -fsSL https://get.tern.dev | sh';
const COMMANDS = {
  macos: 'brew install tern-cli/tap/tern',
  windows: 'winget install Tern.TernCLI',
  linux: ONE_LINER,
};

function codeBlock(command, onCopy, details) {
  const wrap = document.createElement('div');
  wrap.className = 'code';
  const code = document.createElement('code');
  code.textContent = command;
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Copy';
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(command);
    } catch {
      /* clipboard can be blocked (http, iframe); the click still counts */
    }
    button.textContent = 'Copied';
    setTimeout(() => (button.textContent = 'Copy'), 1500);
    onCopy?.({ command, ...details });
  });
  wrap.append(code, button);
  return wrap;
}

function detectOs() {
  const p = (navigator.userAgentData?.platform || navigator.platform || '').toLowerCase();
  if (p.includes('mac')) return 'macos';
  if (p.includes('win')) return 'windows';
  return 'linux';
}

// Control: a single universal command.
function oneLiner(root, onCopy) {
  root.innerHTML = '<h2>Install</h2><p>One command, any Unix-like shell:</p>';
  root.append(codeBlock(ONE_LINER, onCopy, { step: 'install' }));
  root.insertAdjacentHTML('beforeend', '<p class="hint">Then run <code>tern init</code>.</p>');
}

// Variation A: explicit numbered steps. Only step 2 (the install) is the conversion.
function steps(root, onCopy) {
  root.innerHTML = '<h2>Get started in 3 steps</h2>';
  const ol = document.createElement('ol');
  ol.className = 'steps';
  const items = [
    ['Check you have a shell and curl', 'curl --version', null],
    ['Install Tern', ONE_LINER, onCopy],
    ['Create your first config', 'tern init', null],
  ];
  for (const [label, cmd, handler] of items) {
    const li = document.createElement('li');
    li.innerHTML = `<p>${label}</p>`;
    li.append(codeBlock(cmd, handler, { step: 'install' }));
    ol.append(li);
  }
  root.append(ol);
}

// Variation B: OS tabs with the visitor's OS preselected and a native command per OS.
function osPicker(root, onCopy) {
  root.innerHTML = '<h2>Install for your system</h2>';
  const tabs = document.createElement('div');
  tabs.className = 'tabs';
  tabs.setAttribute('role', 'tablist');
  const panel = document.createElement('div');
  const labels = { macos: 'macOS', windows: 'Windows', linux: 'Linux' };

  const select = (os) => {
    for (const b of tabs.children) b.setAttribute('aria-selected', String(b.dataset.os === os));
    panel.replaceChildren(codeBlock(COMMANDS[os], onCopy, { step: 'install', os }));
  };
  for (const os of Object.keys(COMMANDS)) {
    const b = document.createElement('button');
    b.type = 'button';
    b.role = 'tab';
    b.dataset.os = os;
    b.textContent = labels[os];
    b.addEventListener('click', () => select(os));
    tabs.append(b);
  }
  root.append(tabs, panel);
  select(detectOs());
}

export const RENDERERS = { one_liner: oneLiner, steps, os_picker: osPicker };
