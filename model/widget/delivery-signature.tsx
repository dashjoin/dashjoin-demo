// The customer signs for a delivery: draw with mouse, pen or finger, then save. Registered by
// delivery-signature.json ("source-pointer": "tsx"), used on the "React widgets" reference page
// (model/page/ref-react.json). "order" is the order ID; on an order page it comes from the record:
//
//   { "widget": "delivery-signature", "order": 10248 }
//
// Shows how to add a library the UI does not ship:
//   1. its ES module build goes into the app folder, version in the name, license next to it:
//      assets/lib/signature-pad-5.1.8.min.mjs (from the npm package signature_pad, dist/signature_pad.min.js)
//   2. useLibrary() loads it once for all widgets; undefined while loading
// A demo: the signature stays in the browser tab (sessionStorage), it is not sent anywhere.

import { useEffect, useRef, useState } from 'react';
import { notify, useLibrary, useScope, useTranslate } from '@dashjoin/sdk';
import { Button, Card, CardContent, Loading } from '@dashjoin/ui';

const key = (order: unknown) => `delivery-signature:${order}`;

export default function DeliverySignature({ widget }) {
  const t = useTranslate();
  const { value } = useScope();
  const order = widget.order ?? value?.ORDER_ID;
  const lib = useLibrary('/assets/lib/signature-pad-5.1.8.min.mjs');
  const canvas = useRef<HTMLCanvasElement>(null);
  const pad = useRef<any>(null);
  const [empty, setEmpty] = useState(true);
  // the saved signature (an SVG data URL) of this order, if any
  const [saved, setSaved] = useState(() => sessionStorage.getItem(key(order)));

  useEffect(() => {
    if (!lib || !canvas.current) return;
    const el = canvas.current;
    // a sharp line on high-DPI screens: size the canvas in device pixels
    const ratio = Math.max(window.devicePixelRatio || 1, 1);
    el.width = el.offsetWidth * ratio;
    el.height = el.offsetHeight * ratio;
    el.getContext('2d')!.scale(ratio, ratio);
    const p = new lib.default(el, { penColor: getComputedStyle(el).color });
    p.addEventListener('endStroke', () => setEmpty(p.isEmpty()));
    pad.current = p;
    return () => p.off();
  }, [lib]);

  const clear = () => {
    pad.current.clear();
    setEmpty(true);
  };

  const save = () => {
    const url = pad.current.toDataURL('image/svg+xml');
    sessionStorage.setItem(key(order), url);
    setSaved(url);
    clear();
    notify(t('Signature saved'));
  };

  if (!lib) return <Loading />;
  return (
    <Card className="py-4">
      <CardContent className="px-4">
        <div className="flex flex-col gap-3">
          <div className="text-sm text-muted-foreground">{t('Order')} {order}: {t('sign below')}</div>
          <canvas ref={canvas} className="border rounded-md text-foreground" style={{ width: '100%', height: 160, touchAction: 'none' }} />
          <div className="flex gap-2">
            <Button onClick={save} disabled={empty}>{t('Save signature')}</Button>
            <Button variant="outline" onClick={clear} disabled={empty}>{t('Clear')}</Button>
          </div>
          {saved && (
            <>
              <div className="text-sm text-muted-foreground">{t('Saved signature')}:</div>
              {/* an SVG in <img> runs no scripts */}
              <img src={saved} alt={t('Signature')} className="border rounded-md" style={{ height: 80, objectFit: 'contain' }} />
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
