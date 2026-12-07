'use client';

import React, {useState} from 'react';
import {Button} from '@astryxdesign/core';
import {ConfirmDialog} from '@mehan/astryx';

export default function ModalVignetteShowcase() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        variant="destructive"
        label="Revoke production key"
        onClick={() => setOpen(true)}
      />
      <ConfirmDialog
        isOpen={open}
        onOpenChange={setOpen}
        kind="delete"
        title="Revoke production API key?"
        description="Connected edge workers using this key will stop authenticating immediately. This action cannot be undone."
        actionLabel="Revoke key"
        onAction={() => setOpen(false)}
      />
    </>
  );
}
