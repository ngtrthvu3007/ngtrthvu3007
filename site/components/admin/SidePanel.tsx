"use client";
import { Button, Drawer, Flex, Form } from "antd";
import { createContext, type ReactNode, useContext, useRef, useState } from "react";
import type { Field, Value } from "@/hooks/useItemList";
import { adminMessages } from "@/lib/adminMessages";
import { FieldItems } from "./Fields";

const { list: text } = adminMessages;

type Values = Record<string, Value>;
type Preview = (values: Values) => ReactNode;
type Panel = { id: string; title: string; fields: Field[]; preview?: Preview; onSave: (values: Values) => void };
type PanelControl = { openId?: string; openPanel: (panel: Panel) => void; closePanel: () => void };

const PanelContext = createContext<PanelControl | null>(null);

const LivePreview = ({ render }: { render: Preview }) => {
  const values = Form.useWatch((all: Values) => all);
  return values && render(values);
};

// The one panel of a screen. The list beside it stays usable while it is open.
export function SidePanel({ children }: { children: ReactNode }) {
  const [panel, setPanel] = useState<Panel | null>(null);
  const changed = useRef(false);

  const closePanel = () => {
    changed.current = false;
    setPanel(null);
  };
  const openPanel = (next: Panel) => {
    if (next.id === panel?.id) return;
    if (changed.current && !window.confirm(text.discardAsk)) return;
    changed.current = false;
    setPanel(next);
  };

  return (
    <PanelContext value={{ openId: panel?.id, openPanel, closePanel }}>
      {children}
      <Drawer
        open={Boolean(panel)}
        title={panel?.title}
        onClose={closePanel}
        mask={false}
        size={416}
        classNames={{ wrapper: "max-w-full" }}
        footer={
          <Flex justify="end" gap="small">
            <Button onClick={closePanel}>{text.cancel}</Button>
            <Button type="primary" htmlType="submit" form="panel">
              {text.ok}
            </Button>
          </Flex>
        }>
        {panel && (
          <Form
            id="panel"
            key={panel.id}
            layout="vertical"
            onValuesChange={() => {
              changed.current = true;
            }}
            onFinish={(values) => {
              panel.onSave(values);
              closePanel();
            }}
            className="flex flex-col gap-4">
            {panel.preview && <LivePreview render={panel.preview} />}
            <FieldItems fields={panel.fields} />
          </Form>
        )}
      </Drawer>
    </PanelContext>
  );
}

export function useSidePanel() {
  const context = useContext(PanelContext);
  if (!context) throw new Error("useSidePanel needs SidePanel");
  return context;
}
