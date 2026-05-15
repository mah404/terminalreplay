const demo = document.querySelector("#demo");
const lines = [
  "$ terminalreplay record",
  "● recording started — exit the shell to finish",
  "$ npm test",
  "✓ 42 tests passed",
  "$ terminalreplay export session.tr --gif",
  "✔ Export complete"
];
let line = 0, char = 0, buffer = "";
function type() {
  if (line >= lines.length) return;
  buffer += lines[line][char++] ?? "\n";
  demo.textContent = buffer;
  if (char > lines[line].length) { line += 1; char = 0; }
  setTimeout(type, line === 0 ? 45 : 28);
}
type();
