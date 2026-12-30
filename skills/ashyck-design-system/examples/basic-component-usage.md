# Example 1: Basic Component Usage (`Button`, `Inputs`, `DataDisplay`, `Overlays`)

Demonstrates core form controls, tactile button variants, squircle cards, badges, modals, and undo-capable toasts importing directly from `src/components/ds`.

```tsx
import React, { useState } from 'react';
import { AddIcon } from '@solar-icons/react/bold';
import { Button, Kbd } from '../../src/components/ds/Button';
import { Badge, Card } from '../../src/components/ds/DataDisplay';
import { Input, Select, Switch } from '../../src/components/ds/Inputs';
import { Modal, Toast } from '../../src/components/ds/Overlays';

export function BasicComponentExample() {
  const [name, setName] = useState('Daylight Opening Hook');
  const [format, setFormat] = useState('16:9');
  const [autoCaption, setAutoCaption] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  return (
    <div className="space-y-4 max-w-xl">
      <Card
        title="Clip Preset"
        description="Configure default aspect ratio and caption automation."
        action={<Badge tone="pink">Studio Pastel</Badge>}
        interactive
      >
        <div className="space-y-3 mt-2">
          <Input
            label="Preset Title"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter preset name"
          />

          <Select
            label="Target Aspect Ratio"
            value={format}
            onChange={setFormat}
            options={[
              { value: '16:9', label: '16:9 Widescreen' },
              { value: '9:16', label: '9:16 Vertical Reel' },
              { value: '1:1', label: '1:1 Square Feed' },
            ]}
          />

          <Switch
            checked={autoCaption}
            onChange={setAutoCaption}
            label="Enable Outfit Display Captions"
          />

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 surface-divider-t">
            <span className="inline-flex items-center gap-1.5 text-[11.5px] text-[#60605E] dark:text-[#9898A3]">
              Quick save <Kbd keys={['⌘', 'S']} />
            </span>

            <div className="flex items-center gap-2">
              <Button variant="soft" size="sm" onClick={() => setModalOpen(true)}>
                Preview Modal
              </Button>
              <Button
                variant="pastel"
                size="sm"
                leftIcon={<AddIcon className="h-3.5 w-3.5" />}
                onClick={() => setToastMessage(`Saved "${name}" (${format})`)}
              >
                Save Preset
              </Button>
            </div>
          </div>
        </div>
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Confirm Preset Configuration"
        description="Renders centered on desktop and as a bottom sheet on narrow mobile screens."
        size="sm"
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="pastel"
              size="sm"
              onClick={() => {
                setModalOpen(false);
                setToastMessage(`Applied ${name}`);
              }}
            >
              Confirm
            </Button>
          </>
        }
      >
        <p className="text-[12.5px] text-[#60605E] dark:text-[#9898A3]">
          Aspect <strong className="text-[#141416] dark:text-[#F5F5F7]">{format}</strong> · Captions{' '}
          {autoCaption ? 'Enabled' : 'Disabled'}.
        </p>
      </Modal>

      {toastMessage && (
        <Toast
          message={toastMessage}
          tone="success"
          onUndo={() => setToastMessage('Reverted preset change')}
          onDismiss={() => setToastMessage(null)}
        />
      )}
    </div>
  );
}
```
