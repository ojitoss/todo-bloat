type ToolProps = {
  disabled?: boolean;
  onClick?: () => void;
  tone?: 'muted' | 'success' | 'danger';
  title?: string;
};

type Tool<T extends string> = { name: T } & Partial<ToolProps>;

type ToolbarProps<T extends string> = {
  tools: readonly Tool<T>[];
  resolve?: (name: T) => Partial<ToolProps>;
  className?: string;
};

export function Toolbar<T extends string>({ tools, resolve, className }: ToolbarProps<T>) {
  return (
    <div className={className ?? 'toolbar-group'}>
      {tools.map((tool) => {
        const { name, ...overrides } = tool;
        const p = { ...(resolve?.(name) ?? {}), ...overrides };
        return (
          <button
            key={name}
            type="button"
            className={`btn btn-tool btn-tool-${p.tone ?? 'muted'}`}
            onClick={p.onClick}
            disabled={p.disabled}
            title={p.title}
          >
            {name}
          </button>
        );
      })}
    </div>
  );
}
