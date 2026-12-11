// A QR code that opens a product in the app - scan it from a printed price list or a shelf.
// A pre-built widget: it uses an npm React component (react-qr-code), which a TSX widget in
// model/widget cannot import. Built into assets/widgets/product-qr/ by
//
//   cd widgets/product-qr && npm install && cd ../.. && npx dashjoin-widget-build product-qr
//
// which also writes model/widget/product-qr.json. react, @dashjoin/sdk and @dashjoin/ui are not
// bundled: they come from the UI, so hooks, the session and the page context work as in any widget.
//
//   { "widget": "product-qr", "expression": "$read('northwind', 'PRODUCTS', 11)" }

import QRCode from 'react-qr-code';
import { href, useExpression, useTranslate } from '@dashjoin/sdk';
import { AppLink, Card, CardContent, ErrorBox, Loading } from '@dashjoin/ui';

export default function ProductQr({ widget }) {
  const t = useTranslate();
  const { data: product, isLoading, error } = useExpression(widget.expression);
  if (isLoading) return <Loading />;
  if (error) return <ErrorBox error={error} />;
  if (!product) return null;

  const link = href('northwind', 'PRODUCTS', product.PRODUCT_ID);
  return (
    <Card className="py-4">
      <CardContent className="flex items-center gap-4 px-4">
        {/* currentColor: follows the theme and dark mode */}
        <QRCode value={location.origin + link} size={112} fgColor="currentColor" bgColor="transparent" />
        <div className="flex flex-col gap-1">
          <AppLink href={link} className="text-lg font-semibold">{product.PRODUCT_NAME}</AppLink>
          <span className="text-sm text-muted-foreground">{t('Scan to open the product')}</span>
        </div>
      </CardContent>
    </Card>
  );
}
