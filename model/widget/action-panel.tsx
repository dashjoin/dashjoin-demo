// Runtime component that uses other widgets. Three ways to compose:
//
//   1. ui.Button + sdk.useRunExpression()  - a plain button with your own click logic
//   2. <ui.Widget widget={...} />           - any widget (built-in, config or runtime) rendered from
//                                             JSON, with roles / if / title / error handling
//   3. {children}                           - widgets the layout nests inside this one
//
// Registered by action-panel.json next to this file ("source-pointer": "tsx").
//
// Used in a layout (see ../page/ref-compose.json):
//   { "widget": "action-panel",
//     "expression": "{ 'Employees': $count($all('northwind', 'EMPLOYEES')) }",
//     "actions": [
//       { "text": "Platform version", "onClick": "$djVersion().version" },
//       { "text": "Open the variables reference", "navigate": "\"/page/ref-variables\"" } ],
//     "children": [ { "widget": "chart", "database": "northwind", "query": "group", "chart": "bar" } ] }

export default ({ React, sdk, ui }) =>
  function ActionPanel({ widget, children }) {
    const run = sdk.useRunExpression();
    const [clicks, setClicks] = React.useState(0);
    const { data, isLoading, error } = sdk.useExpression(widget.expression);

    return (
      <ui.Card className="py-4">
        <ui.CardContent className="grid gap-4 px-4">
          {isLoading ? <ui.Loading /> : error ? <ui.ErrorBox error={error} /> : <ui.Value data={data} />}

          <div className="flex flex-wrap items-center gap-2">
            {/* 2: the built-in Dashjoin "button" widget, configured from this widget's "actions" */}
            {(widget.actions ?? []).map((action, i) => (
              <ui.Widget key={i} widget={{ widget: 'button', ...action }} />
            ))}

            {/* 1: a plain button; the expression runs with the normal context (user, variable, ...) */}
            <ui.Button
              variant="outline"
              onClick={async () => {
                setClicks(clicks + 1);
                await run('$notify("Hello " & user & ", click #" & n)', { n: clicks + 1 });
              }}
            >
              <ui.Icon name="waving_hand" /> Say hello
            </ui.Button>
          </div>

          {/* 3: whatever the layout nests inside this widget */}
          {children}
        </ui.CardContent>
      </ui.Card>
    );
  };
