// A shelf label for the product shown: name, unit, price and a barcode. Registered by
// product-label.json ("source-pointer": "tsx"), used on the product page (instanceLayout of
// PRODUCTS in model/dj-database/dj%2Fnorthwind.json):
//
//   { "widget": "product-label", "title": "Shelf label" }
//
// Shows three things a runtime widget can do:
//   1. sdk.useScope()    the record of the page (or the foreach item)
//   2. sdk.useLibrary()  a library from the app folder: assets/lib/code39-1.0.0.mjs draws the barcode
//   3. <ui.Widget>       a built-in widget from JSON: a button that runs a catalog query

export default ({ React, sdk, ui }) =>
  function ProductLabel() {
    const t = sdk.useTranslate();
    const locale = sdk.useLocale();
    const { value: product } = sdk.useScope();
    const code39 = sdk.useLibrary('/assets/lib/code39-1.0.0.mjs');

    if (!product) return <ui.Loading />;
    const price = new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD' }).format(product.UNIT_PRICE);
    const code = String(product.PRODUCT_ID).padStart(5, '0');

    return (
      <ui.Card className="py-4">
        <ui.CardContent className="px-4">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ fontSize: 18, fontWeight: 600 }}>{product.PRODUCT_NAME}</div>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
              <span className="text-muted-foreground">{product.QUANTITY_PER_UNIT}</span>
              <span style={{ fontSize: 24, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{price}</span>
            </div>
            {code39 ? (
              // the library builds the SVG from digits only - no data from the record goes into markup
              <div style={{ height: 56, width: '100%' }} dangerouslySetInnerHTML={{ __html: code39.svg(code, { height: 56 }) }} />
            ) : (
              <ui.Loading className="h-14" />
            )}
            <div style={{ textAlign: 'center', fontSize: 12, letterSpacing: '0.3em', fontVariantNumeric: 'tabular-nums' }}>{code}</div>
            <ui.Widget
              widget={{
                widget: 'button',
                text: t('Order 20 more'),
                icon: 'add_shopping_cart',
                onClick: "($query('northwind', 'nw-reorder', {'product': value.PRODUCT_ID, 'amount': 20}); $refresh(); $notify('Ordered'))",
              }}
            />
          </div>
        </ui.CardContent>
      </ui.Card>
    );
  };
