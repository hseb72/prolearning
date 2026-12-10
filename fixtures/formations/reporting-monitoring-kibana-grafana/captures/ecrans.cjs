// Écrans capturés pour les guides en images. Chaque repère est une fonction qui
// renvoie un localisateur Playwright ; son numéro est son rang dans la liste.
// `zone` : la partie de l'écran gardée (localisateur ou rectangle), sinon tout l'écran.

const explore = (panes) => '/explore?schemaVersion=1&orgId=1&panes=' + encodeURIComponent(JSON.stringify(panes));
const prom = (expr, extra = {}) => ({
  datasource: 'lab-prometheus',
  queries: [{ refId: 'A', expr, datasource: { type: 'prometheus', uid: 'lab-prometheus' }, editorMode: 'code', range: true, ...extra }],
  range: { from: 'now-24h', to: 'now' },
});
const loki = (expr) => ({
  datasource: 'lab-loki',
  queries: [{ refId: 'A', expr, datasource: { type: 'loki', uid: 'lab-loki' }, editorMode: 'code', queryType: 'range' }],
  range: { from: 'now-24h', to: 'now' },
});

const tid = (p, s) => p.locator(`[data-testid="data-testid ${s}"]`);
const clic = async (loc, ms = 1500) => { await loc.first().click(); await loc.page().waitForTimeout(ms); };

const grafana = [
  // ---- Module 2 : premiers pas -------------------------------------------
  {
    id: 'gra-connexion', deconnecte: true, url: '/login', attente: 3000,
    action: async (p) => { await p.fill('input[name="user"]', 'formation'); await p.fill('input[name="password"]', 'formation-lab'); },
    reperes: [(p) => p.locator('input[name="user"]'), (p) => p.locator('input[name="password"]'), (p) => p.locator('button[type="submit"]')],
    zone: { x: 340, y: 110, w: 600, h: 440 },
  },
  {
    id: 'gra-accueil', url: '/?orgId=1',
    reperes: [(p) => tid(p, 'Nav menu item').filter({ hasText: 'Dashboards' }), (p) => p.getByText('All clear', { exact: false })],
  },
  {
    id: 'gra-dossier-laboratoire', url: '/dashboards?orgId=1',
    action: async (p) => { await clic(p.getByRole('button', { name: /folder Laboratoire/ })); },
    reperes: [(p) => tid(p, 'Nav menu item').filter({ hasText: 'Dashboards' }), (p) => p.getByRole('link', { name: 'Laboratoire', exact: true }), (p) => p.getByRole('link', { name: 'Santé du laboratoire', exact: true })],
    zone: { x: 0, y: 0, w: 1280, h: 420 },
  },
  {
    id: 'gra-sante-normal', url: '/d/lab-sante?orgId=1', attente: 8000,
    reperes: [(p) => tid(p, 'TimePicker Open Button'), (p) => tid(p, 'RefreshPicker interval button'),
      (p) => tid(p, 'Panel header Cibles joignables'), (p) => tid(p, 'Panel header État des services')],
    zone: { x: 320, y: 0, w: 960, h: 610 },
  },
  {
    id: 'gra-sante-inc05', scenario: 'INC-05', url: '/d/lab-sante?orgId=1&from=now-30m&to=now', attente: 8000,
    reperes: [(p) => tid(p, 'TimePicker Open Button'), (p) => tid(p, 'Panel header Cibles joignables'), (p) => tid(p, 'Panel header État des services')],
    zone: { x: 320, y: 0, w: 960, h: 610 },
  },
  // ---- Module 5 : Explore -------------------------------------------------
  {
    id: 'gra-explore-prometheus', menuFerme: true, attente: 8000,
    url: explore({ a: prom('sum by (service) (rate(lab_http_requests_total{environment="production"}[$__rate_interval]))') }),
    reperes: [(p) => tid(p, 'Select a data source'), (p) => tid(p, 'QueryEditorModeToggle'), (p) => tid(p, 'Query field'),
      (p) => tid(p, 'RefreshPicker run button'), (p) => tid(p, 'TimePicker Open Button'), (p) => tid(p, 'explore-toolbar-split-button'),
      (p) => tid(p, 'explore-toolbar-add-dropdown-button'), (p) => tid(p, 'query-history-button')],
  },
  {
    id: 'gra-explore-split', menuFerme: true, attente: 9000, taille: { width: 1920, height: 1000 },
    url: explore({ a: prom('up{job="lab"}'), b: loki('{job="lab-app", service="api-gateway"} |= "unavailable"') }),
    reperes: [(p) => tid(p, 'Select a data source').nth(0), (p) => tid(p, 'Select a data source').nth(1), (p) => tid(p, 'Query field').nth(1), (p) => tid(p, 'TimePicker Open Button').nth(0)],
  },
  // ---- Module 5 : tableaux de bord ---------------------------------------
  {
    id: 'gra-nouveau-tableau', url: '/dashboard/new?orgId=1', menuFerme: true,
    reperes: [(p) => tid(p, 'sidebar add new panel'), (p) => tid(p, 'sidebar add new row button'), (p) => tid(p, 'sidebar add new variable button'), (p) => tid(p, 'Save dashboard button')],
  },
  {
    id: 'gra-variable-type', url: '/dashboard/new?orgId=1', menuFerme: true,
    action: async (p) => { await clic(tid(p, 'sidebar add new variable button')); },
    reperes: [(p) => tid(p, 'variable type query')],
    zone: { x: 940, y: 40, w: 340, h: 560 },
  },
  {
    id: 'gra-variable-reglages', url: '/dashboard/new?orgId=1', menuFerme: true, taille: { width: 1280, height: 1000 },
    action: async (p) => {
      await clic(tid(p, 'sidebar add new variable button'));
      await clic(p.getByRole('button', { name: 'Query', exact: true }));
      await tid(p, 'variable name input').fill('service');
      await tid(p, 'variable label input').fill('Service');
      for (const o of ['Multi-value', 'Include All value']) await p.locator(`[data-testid*="${o} field property editor"] label`).last().click().catch(() => {});
      await p.waitForTimeout(800);
    },
    reperes: [(p) => tid(p, 'variable name input'), (p) => tid(p, 'variable label input'), (p) => tid(p, 'Query Variable editor open button'),
      (p) => p.locator('[data-testid*="Multi-value field property editor"]'), (p) => p.locator('[data-testid*="Include All value field property editor"]')],
    zone: { x: 940, y: 40, w: 340, h: 960 },
  },
  {
    id: 'gra-variable-requete', url: '/dashboard/new?orgId=1', menuFerme: true, taille: { width: 1280, height: 1000 },
    action: async (p) => {
      await clic(tid(p, 'sidebar add new variable button'));
      await clic(p.getByRole('button', { name: 'Query', exact: true }));
      await tid(p, 'variable name input').fill('service');
      await clic(tid(p, 'Query Variable editor open button'), 2500);
      await clic(tid(p, 'query type-input'), 800);
      await clic(p.getByRole('option', { name: 'Classic query' }));
      await tid(p, 'prometheus classic query').fill('label_values(lab_http_requests_total, service)');
      await p.keyboard.press('Tab');
      await clic(tid(p, 'Query Variable editor preview button'), 3000);
    },
    reperes: [(p) => tid(p, 'Select a data source'), (p) => tid(p, 'query type'), (p) => tid(p, 'prometheus classic query'),
      (p) => tid(p, 'Query Variable editor preview button'), (p) => tid(p, 'Query Variable editor apply button')],
  },
  {
    id: 'gra-panneau-vide', url: '/dashboard/new?orgId=1', menuFerme: true,
    action: async (p) => { await clic(tid(p, 'sidebar add new panel'), 2500); },
    reperes: [(p) => tid(p, 'UnconfiguredPanel action-button configure'), (p) => tid(p, 'Panel editor option pane field input Title')],
  },
  {
    id: 'gra-editeur-requete', url: '/dashboard/new?orgId=1', menuFerme: true, taille: { width: 1440, height: 900 },
    action: async (p) => {
      await clic(tid(p, 'sidebar add new panel'), 2500);
      await clic(tid(p, 'UnconfiguredPanel action-button configure'), 3000);
      await clic(tid(p, 'radio-button-option code').first(), 1500);
      await p.locator('[data-testid="data-testid Query field"] .monaco-editor').first().click();
      await p.keyboard.type('sum by (service) (rate(lab_http_requests_total{environment="production"}[$__rate_interval]))');
      await p.keyboard.press('Escape');
      await clic(p.getByRole('button', { name: 'Run queries' }), 3000);
    },
    reperes: [(p) => tid(p, 'Select a data source'), (p) => tid(p, 'QueryEditorModeToggle'), (p) => tid(p, 'Query field'), (p) => tid(p, 'prometheus options'),
      (p) => tid(p, 'Tab Visualizations'), (p) => tid(p, 'Back to dashboard button'), (p) => tid(p, 'Save dashboard button')],
  },
  {
    id: 'gra-editeur-options', url: '/dashboard/new?orgId=1', menuFerme: true, taille: { width: 1440, height: 900 },
    action: async (p) => {
      await clic(tid(p, 'sidebar add new panel'), 2500);
      await clic(tid(p, 'UnconfiguredPanel action-button configure'), 3000);
      await clic(tid(p, 'Tab Visualizations'));
      await tid(p, 'Panel editor viz type picker search input').fill('Stat');
      await clic(tid(p, 'Plugin visualization item Stat'), 2500);
      await clic(p.getByRole('button', { name: 'Search options' }));
      await p.keyboard.type('Unit');
      await p.waitForTimeout(1500);
    },
    reperes: [(p) => tid(p, 'Plugin visualization item Stat').or(p.getByText('Change', { exact: true })).first(), (p) => p.getByRole('button', { name: 'Search options' }).locator('xpath=..'),
      (p) => p.locator('[data-testid*="Unit field property editor"]')],
  },
  {
    id: 'gra-import', url: '/dashboard/import?orgId=1', menuFerme: true,
    reperes: [(p) => p.getByText('Upload dashboard JSON file').first(), (p) => p.locator('textarea, .monaco-editor').first(), (p) => p.getByRole('button', { name: 'Load', exact: true })],
  },
  // ---- Module 5 : alertes (règles du corrigé chargées) ---------------------
  {
    id: 'gra-regles', url: '/alerting/list?view=list', menuFerme: true, regles: true,
    reperes: [(p) => tid(p, 'rule-list new-alert-rule-link'), (p) => tid(p, 'rule-list more-menu-trigger-button'), (p) => p.getByText('Service injoignable').first()],
  },
  {
    id: 'gra-regle-requete', url: '/alerting/new/alerting', menuFerme: true, taille: { width: 1280, height: 1000 },
    action: async (p) => {
      await p.getByPlaceholder('Give your alert rule a name').fill('Service injoignable');
      await clic(tid(p, 'radio-button-option code').first(), 1500);
      await p.locator('[data-testid="data-testid Query field"] .monaco-editor').first().click();
      await p.keyboard.type('up{job="lab"}');
      await p.locator('body').click({ position: { x: 5, y: 500 } }).catch(() => {});
      await p.waitForTimeout(1000);
    },
    reperes: [(p) => p.getByPlaceholder('Give your alert rule a name'), (p) => tid(p, 'Select a data source'), (p) => tid(p, 'QueryEditorModeToggle'), (p) => tid(p, 'Query field'),
      (p) => p.getByText('Alert condition', { exact: true }).locator('xpath=ancestor::*[3]'), (p) => p.getByRole('button', { name: /Preview alert rule condition/ })],
  },
  {
    id: 'gra-regle-dossier', url: '/alerting/new/alerting', menuFerme: true, taille: { width: 1280, height: 2600 },
    reperes: [(p) => tid(p, 'folder-picker-trigger-button'), (p) => p.getByRole('button', { name: 'New folder' }), (p) => tid(p, 'alert-rule add-labels-button'), (p) => tid(p, 'alert-rule group-picker'),
      (p) => tid(p, 'alert-rule new-evaluation-group-button'), (p) => tid(p, 'alert-rule pending-period-input')],
    zone: (p) => tid(p, 'alert-rule step-3').or(tid(p, 'alert-rule step-4')).first(),
  },
  {
    id: 'gra-regle-notification', url: '/alerting/new/alerting', menuFerme: true, taille: { width: 1280, height: 2600 },
    reperes: [(p) => tid(p, 'alert-rule contact-point-input'), (p) => p.locator('[data-testid="annotation-key-0"]'), (p) => tid(p, 'alert-rule save-rule-button')],
    zone: (p) => tid(p, 'alert-rule step-5'),
  },
  {
    id: 'gra-silence', url: '/alerting/silence/new', menuFerme: true, taille: { width: 1280, height: 1000 },
    reperes: [(p) => p.getByText('Silence start and end').first(), (p) => p.getByText('Duration').first(), (p) => p.getByText('Label').first(), (p) => p.getByText('Comment').first(), (p) => p.getByRole('button', { name: /Save silence|Create/ })],
  },
  // ---- Module 5 : configuration as code ------------------------------------
  {
    id: 'gra-export-menu', url: '/d/lab-sante?orgId=1', menuFerme: true,
    action: async (p) => { await clic(tid(p, 'new export button menu')); },
    reperes: [(p) => tid(p, 'new export button menu'), (p) => p.getByRole('menuitem', { name: /Export as code/ })],
  },
  {
    id: 'gra-export-code', url: '/d/lab-sante?orgId=1', menuFerme: true, taille: { width: 1280, height: 900 },
    action: async (p) => {
      await clic(tid(p, 'new export button menu'));
      await clic(p.getByRole('menuitem', { name: /Export as code/ }), 2500);
      await clic(p.getByText('Advanced options').first());
      await p.locator('input[title="Classic"]').click({ force: true });
      await p.waitForTimeout(1500);
    },
    reperes: [(p) => p.getByText('Advanced options').first(), (p) => p.locator('input[title="Classic"]').locator('xpath=..'), (p) => p.getByText('This dashboard uses the V2 schema', { exact: false }),
    ],
    zone: { x: 640, y: 0, w: 640, h: 330 },
  },
  {
    id: 'gra-regles-export', url: '/alerting/list?view=list', menuFerme: true, regles: true, taille: { width: 1280, height: 900 },
    action: async (p) => {
      await clic(tid(p, 'rule-list more-menu-trigger-button'));
      await clic(p.getByText('Export all Grafana rules'), 3000);
      await clic(tid(p, 'Tab YAML'));
    },
    reperes: [(p) => tid(p, 'Tab YAML')],
    zone: { x: 640, y: 0, w: 640, h: 330 },
  },
];

const ts = (p, s) => p.locator(`[data-test-subj="${s}"]`);

const kibana = [
  // ---- Module 2 : premiers pas -------------------------------------------
  {
    id: 'kib-connexion', deconnecte: true, url: '/login', attente: 4000,
    action: async (p) => { await p.fill('input[name="username"]', 'formation'); await p.fill('input[name="password"]', 'formation-lab'); },
    reperes: [(p) => p.locator('input[name="username"]'), (p) => p.locator('input[name="password"]'), (p) => p.locator('button[type="submit"]')],
    zone: { x: 340, y: 200, w: 600, h: 400 },
  },
  {
    id: 'kib-bienvenue', url: '/app/home#/', attente: 6000,
    reperes: [(p) => p.getByRole('button', { name: 'Explore on my own' }).or(p.getByRole('link', { name: 'Explore on my own' })).first()],
    zone: { x: 400, y: 40, w: 480, h: 660 },
  },
  {
    id: 'kib-menu', url: '/app/home#/', attente: 6000,
    action: async (p) => {
      await p.getByText('Explore on my own').click({ timeout: 5000 }).catch(() => {});
      await p.waitForTimeout(3000);
      await clic(ts(p, 'toggleNavButton'), 2000);
    },
    reperes: [(p) => ts(p, 'toggleNavButton'), (p) => p.getByRole('link', { name: 'Discover', exact: true }).first(), (p) => p.getByRole('link', { name: 'Dashboards', exact: true }).first(),
      (p) => p.getByRole('link', { name: 'Visualize library', exact: true }).first()],
    zone: { x: 0, y: 0, w: 640, h: 420 },
  },
  {
    id: 'kib-menu-gestion', url: '/app/home#/', attente: 6000,
    action: async (p) => {
      await p.getByText('Explore on my own').click({ timeout: 5000 }).catch(() => {});
      await p.waitForTimeout(3000);
      await clic(ts(p, 'toggleNavButton'), 2000);
      await ts(p, 'collapsibleNav').locator('a', { hasText: 'Stack Management' }).scrollIntoViewIfNeeded();
      await p.waitForTimeout(800);
    },
    reperes: [(p) => ts(p, 'collapsibleNavGroup-management').locator('button, a').first(), (p) => ts(p, 'collapsibleNav').locator('a', { hasText: 'Stack Management' })],
    zone: { x: 0, y: 380, w: 640, h: 420 },
  },
  // ---- Module 4 : vues de données (avant tout import) ----------------------
  {
    id: 'kib-vues-de-donnees', url: '/app/management/kibana/dataViews', attente: 7000, taille: { width: 1280, height: 1100 },
    reperes: [(p) => ts(p, 'dataViews'), (p) => ts(p, 'createDataViewButton')],
  },
  {
    id: 'kib-creer-vue', url: '/app/management/kibana/dataViews', attente: 7000,
    action: async (p) => {
      await clic(ts(p, 'createDataViewButton'), 2500);
      await ts(p, 'createIndexPatternNameInput').fill('Journaux applicatifs (lab-logs)');
      await ts(p, 'createIndexPatternTitleInput').fill('lab-logs*');
      await p.waitForTimeout(2500);
      await clic(ts(p, 'comboBoxToggleListButton'), 1000);
      await clic(p.getByRole('option', { name: '@timestamp' }), 1000);
    },
    reperes: [(p) => ts(p, 'createIndexPatternNameInput'), (p) => ts(p, 'createIndexPatternTitleInput'), (p) => ts(p, 'timestampField'),
      (p) => ts(p, 'createIndexPatternStep1IndicesList'), (p) => ts(p, 'saveIndexPatternButton')],
    zone: { x: 320, y: 96, w: 960, h: 704 },
  },
  // ---- Module 4 : Discover (vues de données du corrigé importées) ----------
  {
    id: 'kib-discover', taille: { width: 1280, height: 900 }, attente: 12000,
    url: `/app/discover#/?_g=(time:(from:now-24h,to:now))&_a=(dataSource:(dataViewId:lab-logs,type:dataView),query:(language:kuery,query:'${encodeURIComponent('environment : "production" and status_code >= 500')}'))`,
    reperes: [(p) => ts(p, 'discover-dataView-switch-link'), (p) => ts(p, 'queryInput'), (p) => ts(p, 'dateRangePickerControlButton'), (p) => ts(p, 'querySubmitButton'),
      (p) => ts(p, 'unifiedHistogramBreakdownSelectorButton'), (p) => ts(p, 'discoverQueryHits'), (p) => ts(p, 'field-service-showDetails'), (p) => ts(p, 'docTableExpandToggleColumn').first()],
  },
  {
    id: 'kib-discover-barre', attente: 10000,
    url: `/app/discover#/?_g=(time:(from:now-24h,to:now))&_a=(dataSource:(dataViewId:lab-logs,type:dataView))`,
    reperes: [(p) => ts(p, 'select-text-based-language-btn'), (p) => ts(p, 'app-menu-overflow-button'), (p) => ts(p, 'discoverSaveButton')],
    zone: { x: 640, y: 40, w: 640, h: 170 },
  },
  {
    id: 'kib-discover-champ', taille: { width: 1280, height: 900 }, attente: 12000,
    url: `/app/discover#/?_g=(time:(from:now-24h,to:now))&_a=(dataSource:(dataViewId:lab-logs,type:dataView),query:(language:kuery,query:'${encodeURIComponent('environment : "production" and status_code >= 500 and service : "payment-service"')}'))`,
    action: async (p) => { await clic(ts(p, 'field-message-showDetails'), 3000); },
    reperes: [(p) => ts(p, 'field-message-showDetails'), (p) => p.getByRole('dialog').first()],
    zone: { x: 0, y: 140, w: 760, h: 700 },
  },
  {
    id: 'kib-discover-document', taille: { width: 1280, height: 900 }, attente: 12000,
    url: `/app/discover#/?_g=(time:(from:now-24h,to:now))&_a=(dataSource:(dataViewId:lab-logs,type:dataView),query:(language:kuery,query:'${encodeURIComponent('service : "payment-service" and status_code >= 500')}'))`,
    action: async (p) => { await clic(ts(p, 'docTableExpandToggleColumn').first(), 3000); },
    reperes: [(p) => ts(p, 'docTableExpandToggleColumn').first(), (p) => p.getByRole('dialog').getByText('trace_id', { exact: true }).locator('xpath=ancestor::*[@role="row"][1]')],
  },
  {
    id: 'kib-periode', attente: 10000,
    url: `/app/discover#/?_g=(time:(from:now-24h,to:now))&_a=(dataSource:(dataViewId:lab-logs,type:dataView))`,
    action: async (p) => { await clic(ts(p, 'dateRangePickerControlButton'), 2000); },
    reperes: [(p) => p.getByRole('tab', { name: 'Presets' }).locator('xpath=ancestor::*[contains(@class,"euiPanel") or @role="dialog"][1]').first(), (p) => p.getByText('Last 24 hours').or(p.getByText('Last 3 hours')).first(), (p) => p.getByText('Custom range').first()],
  },
  {
    id: 'kib-esql', taille: { width: 1280, height: 900 }, attente: 14000,
    url: `/app/discover#/?_g=(time:(from:now-24h,to:now))&_a=(dataSource:(type:esql),query:(esql:'${encodeURIComponent('FROM lab-logs\n| WHERE environment == "production" AND service != "api-gateway"\n| STATS requetes = COUNT(*), erreurs = COUNT(*) WHERE status_code >= 500 BY service\n| EVAL taux = ROUND(100.0 * erreurs / requetes, 2)\n| SORT taux DESC')}'))`,
    action: async (p) => {
      await clic(ts(p, 'select-text-based-language-btn'), 6000);
      const ed = p.locator('.monaco-editor').first();
      await ed.click(); await p.keyboard.press('ControlOrMeta+A'); await p.keyboard.press('Delete');
      await p.keyboard.insertText('FROM lab-logs\n| WHERE environment == "production" AND service != "api-gateway"\n| STATS requetes = COUNT(*), erreurs = COUNT(*) WHERE status_code >= 500 BY service\n| EVAL taux = ROUND(100.0 * erreurs / requetes, 2)\n| SORT taux DESC');
      await p.keyboard.press('Escape');
      await clic(ts(p, 'querySubmitButton'), 6000);
    },
    reperes: [(p) => p.locator('.monaco-editor').first(), (p) => ts(p, 'querySubmitButton'), (p) => ts(p, 'dateRangePickerControlButton').or(ts(p, 'superDatePickerShowDatesButton')).first()],
  },
  // ---- Module 4 : tableaux de bord et Lens --------------------------------
  {
    id: 'kib-tableau-ajout', url: '/app/dashboards#/create?_g=(time:(from:now-24h,to:now))', attente: 9000,
    action: async (p) => { await clic(ts(p, 'dashboardAddTopNavButton'), 2000); },
    reperes: [(p) => ts(p, 'dashboardAddTopNavButton'), (p) => ts(p, 'create-action-Visualization').last(), (p) => ts(p, 'create-action-Control'), (p) => ts(p, 'dashboardInteractiveSaveMenuItem')],
  },
  {
    id: 'kib-lens', url: '/app/lens#/edit/lab-lens-p95?_g=(time:(from:now-24h,to:now))', attente: 10000,
    reperes: [(p) => ts(p, 'lns-dataView-switch-link'), (p) => ts(p, 'queryInput'), (p) => ts(p, 'lnsChartSwitchPopover'), (p) => ts(p, 'lnsXY_xDimensionPanel'),
      (p) => ts(p, 'lnsXY_yDimensionPanel'), (p) => ts(p, 'lnsXY_splitDimensionPanel'), (p) => ts(p, 'lnsApp_saveButton')],
  },
  {
    id: 'kib-lens-dimension', url: '/app/lens#/edit/lab-lens-p95?_g=(time:(from:now-24h,to:now))', attente: 10000, taille: { width: 1280, height: 900 },
    action: async (p) => { await clic(ts(p, 'lnsXY_yDimensionPanel').locator('[data-test-subj="lnsLayerPanel-dimensionLink"]'), 2500); },
    reperes: [(p) => p.getByRole('button', { name: /Percentile/ }).first(), (p) => p.getByText('Field', { exact: true }).first(), (p) => p.getByRole('button', { name: /Formula/ }).first()],
    zone: { x: 620, y: 140, w: 660, h: 760 },
  },
  {
    id: 'kib-lens-formule', url: '/app/lens#/edit/lab-lens-dispo?_g=(time:(from:now-24h,to:now))', attente: 10000, taille: { width: 1280, height: 900 },
    action: async (p) => { await clic(p.locator('[data-test-subj="lnsLayerPanel-dimensionLink"]').first(), 3000); },
    reperes: [(p) => p.getByRole('button', { name: /Formula/ }).first(), (p) => p.locator('.monaco-editor').first()],
  },
  // ---- Module 4 : alertes ---------------------------------------------------
  {
    id: 'kib-connecteur', url: '/app/management/insightsAndAlerting/triggersActionsConnectors/connectors', attente: 8000, taille: { width: 1280, height: 900 },
    action: async (p) => {
      await clic(ts(p, 'createConnectorButton'), 2500);
      await ts(p, 'createConnectorsModalSearch').fill('Index');
      await p.waitForTimeout(1500);
      await clic(ts(p, '.index-card'), 2500);
      await ts(p, 'nameInput').fill('Index lab-alertes');
      await ts(p, 'connectorIndexesComboBox').locator('input').fill('lab-alertes');
      await p.waitForTimeout(1500);
      await p.getByRole('option', { name: 'lab-alertes' }).first().click();
      await p.waitForTimeout(2500);
    },
    reperes: [(p) => ts(p, 'nameInput'), (p) => ts(p, 'connectorIndexesComboBox'), (p) => p.getByRole('button', { name: 'Save', exact: true })],
    zone: { x: 640, y: 96, w: 640, h: 804 },
  },
  {
    id: 'kib-regle-type', url: '/app/management/insightsAndAlerting/triggersActions/rules', attente: 8000,
    action: async (p) => {
      await clic(ts(p, 'createRuleButton'), 2500);
      await ts(p, 'ruleTypeModalSearch').fill('Elasticsearch query');
      await p.waitForTimeout(2000);
    },
    reperes: [(p) => ts(p, 'ruleTypeModalSearch'), (p) => ts(p, '.es-query-SelectOption')],
  },
  {
    id: 'kib-regle-requete', url: '/app/management/insightsAndAlerting/triggersActions/rules', attente: 8000, taille: { width: 1280, height: 1100 },
    action: async (p) => {
      await clic(ts(p, 'createRuleButton'), 2500);
      await ts(p, 'ruleTypeModalSearch').fill('Elasticsearch query');
      await p.waitForTimeout(1500);
      await clic(ts(p, '.es-query-SelectOption'), 4000);
      await clic(ts(p, 'queryFormType_searchSource'), 4000);
      await ts(p, 'queryInput').fill('service : "api-gateway" and status_code >= 500');
      await p.waitForTimeout(800);
    },
    reperes: [(p) => ts(p, 'selectedRuleFormTypeTitle'), (p) => ts(p, 'selectDataViewExpression'), (p) => ts(p, 'queryInput'), (p) => ts(p, 'thresholdPopover'), (p) => ts(p, 'forLastExpression'),
      (p) => ts(p, 'testQuery'), (p) => ts(p, 'ruleSchedule')],
    zone: { x: 265, y: 96, w: 1015, h: 1004 },
  },
  {
    id: 'kib-regle-esql', url: '/app/management/insightsAndAlerting/triggersActions/rules', attente: 8000, taille: { width: 1280, height: 1100 },
    action: async (p) => {
      await clic(ts(p, 'createRuleButton'), 2500);
      await ts(p, 'ruleTypeModalSearch').fill('Elasticsearch query');
      await p.waitForTimeout(1500);
      await clic(ts(p, '.es-query-SelectOption'), 4000);
      await clic(ts(p, 'queryFormType_esqlQuery'), 4000);
      await p.locator('.monaco-editor').first().click();
      await p.keyboard.insertText('FROM lab-events\n| WHERE environment == "production"\n| STATS initiees = COUNT(*) WHERE event_type == "transaction_initiee",\n        refusees = COUNT(*) WHERE event_type == "transaction_refusee"\n| EVAL taux_refus = ROUND(100.0 * refusees / initiees, 1)\n| WHERE initiees >= 10 AND taux_refus > 25');
      await p.keyboard.press('Escape'); await p.waitForTimeout(800);
    },
    reperes: [(p) => p.locator('.monaco-editor').first(), (p) => p.getByRole('button', { name: /Test query/ }).first(), (p) => p.getByText('Select a time field').first(), (p) => p.getByText('Set the time window').first()],
    zone: { x: 265, y: 96, w: 1015, h: 1004 },
  },
  {
    id: 'kib-regle-fin', url: '/app/management/insightsAndAlerting/triggersActions/rules', attente: 8000, taille: { width: 1280, height: 2200 },
    action: async (p) => {
      await clic(ts(p, 'createRuleButton'), 2500);
      await ts(p, 'ruleTypeModalSearch').fill('Elasticsearch query');
      await p.waitForTimeout(1500);
      await clic(ts(p, '.es-query-SelectOption'), 4000);
    },
    reperes: [(p) => ts(p, 'ruleActionsAddActionButton'), (p) => ts(p, 'ruleDetailsNameInput'), (p) => ts(p, 'rulePageFooterSaveButton')],
    zone: (p) => ts(p, 'ruleFormStep-actions'),
  },
  // ---- Module 4 : objets enregistrés -----------------------------------------
  {
    id: 'kib-objets', url: '/app/management/kibana/objects', attente: 8000,
    action: async (p) => { await ts(p, 'checkboxSelectRow-dashboard:lab-tableau-reference').check(); await p.waitForTimeout(1000); },
    reperes: [(p) => ts(p, 'checkboxSelectRow-dashboard:lab-tableau-reference'), (p) => ts(p, 'savedObjectsManagementTableExportButton').or(p.getByRole('button', { name: 'Export', exact: true })).first(), (p) => ts(p, 'importObjects')],
  },
  {
    id: 'kib-objets-import', url: '/app/management/kibana/objects', attente: 8000,
    action: async (p) => { await clic(ts(p, 'importObjects'), 2500); },
    reperes: [(p) => p.getByRole('dialog').locator('input[type="file"]').locator('xpath=..'), (p) => p.getByText(/Automatically overwrite conflicts/).first(), (p) => ts(p, 'importSavedObjectsImportBtn').or(p.getByRole('button', { name: 'Import', exact: true })).last()],
    zone: { x: 640, y: 96, w: 640, h: 704 },
  },
  {
    id: 'kib-tableau-reference', url: '/app/dashboards#/view/lab-tableau-reference?_g=(time:(from:now-24h,to:now))', attente: 14000,
    reperes: [(p) => ts(p, 'dateRangePickerControlButton')],
  },
];

module.exports = { grafana, kibana, explore, prom, loki };
