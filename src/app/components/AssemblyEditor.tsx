import { StreamLanguage } from '@codemirror/language';
import CodeMirror from '@uiw/react-codemirror';

interface AssemblyEditorProps {
  value: string;
  onChange: (value: string) => void;
}

const assemblyLanguage = StreamLanguage.define({
  token(stream) {
    if (stream.eatSpace()) return null;
    if (stream.match(/[;#].*/)) return 'comment';
    if (stream.match(/^[A-Za-z_][A-Za-z0-9_]*:/)) return 'labelName';
    if (stream.match(/^(MOVI|LOAD|STORE|ADD|SUB|CMP|JMP|JZ|JNZ|CALL|RET|MOVE|TURN|SENSE|OUT|HALT)\b/i)) {
      return 'keyword';
    }
    if (stream.match(/^R[0-3]\b/i)) return 'variableName';
    if (stream.match(/^(0x[0-9a-f]+|0b[01]+|\d+)\b/i)) return 'number';
    stream.next();
    return null;
  },
});

export function AssemblyEditor({ value, onChange }: AssemblyEditorProps) {
  return (
    <div className="assembly-editor">
      <CodeMirror
        value={value}
        height="280px"
        theme="dark"
        extensions={[assemblyLanguage]}
        basicSetup={{
          lineNumbers: true,
          foldGutter: false,
          highlightActiveLine: true,
          autocompletion: false,
        }}
        onChange={onChange}
        placeholder="; 在这里写汇编，比如 MOVE"
      />
    </div>
  );
}
