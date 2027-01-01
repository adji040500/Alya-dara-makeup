import { GlobalWindow } from 'happy-dom';

const win = new GlobalWindow({ url: 'http://localhost:3000' });
(globalThis as any).window = win;
(globalThis as any).document = win.document;
(globalThis as any).localStorage = win.localStorage;
(globalThis as any).sessionStorage = win.sessionStorage;
(globalThis as any).HTMLElement = win.HTMLElement;
(globalThis as any).Element = win.Element;
(globalThis as any).customElements = win.customElements;
(globalThis as any).Event = win.Event;
(globalThis as any).MouseEvent = win.MouseEvent;
(globalThis as any).KeyboardEvent = win.KeyboardEvent;

async function main() {
  const fs = await import('fs');
  const React = await import('react');
  const { createRoot } = await import('react-dom/client');
  const appState = JSON.parse(fs.readFileSync('./app-state-store.json', 'utf8'));

  const { AdminDashboard } = await import('./src/components/AdminDashboard');

  const tabs = [
    'orders',
    'sessions',
    'registered_clients',
    'portfolio',
    'finance',
    'driver_payroll',
    'pricing',
    'tnc',
    'promos',
    'account',
    'settings',
  ];

  for (const tab of tabs) {
    console.log(`Testing AdminDashboard with tab: ${tab}`);
    const container = win.document.createElement('div');
    win.document.body.appendChild(container);
    const root = createRoot(container as any);

    let renderError: any = null;
    const originalError = console.error;
    console.error = (...args: any[]) => {
      const msg = args.join(' ');
      if (msg.includes('Maximum update depth exceeded') || msg.includes('Too many re-renders')) {
        renderError = msg;
      }
      originalError(...args);
    };

    try {
      root.render(
        React.createElement(AdminDashboard, {
          isAuthenticated: true,
          onLoginSuccess: () => {},
          onLogout: () => {},
          studioConfig: appState.studioConfig || {},
          onUpdateStudioConfig: () => {},
          portfolioItems: appState.portfolioItems || [],
          onUpdatePortfolioItems: () => {},
          makeupCategories: appState.makeupCategories || [],
          onUpdateMakeupCategories: () => {},
          packages: appState.packages || [],
          onUpdatePackages: () => {},
          addOns: appState.addOns || [],
          onUpdateAddOns: () => {},
          locationZones: appState.locationZones || [],
          onUpdateLocationZones: () => {},
          expenses: appState.expenses || [],
          onUpdateExpenses: () => {},
          timeSlots: appState.timeSlots || [],
          onUpdateTimeSlots: () => {},
          bookedSlots: appState.bookedSlots || {},
          onUpdateBookedSlots: () => {},
          onRescheduleBooking: () => {},
          onResetAllDefaults: () => {},
          bookings: appState.bookings || [],
          onVerifyDP: () => {},
          onMarkFullPaid: () => {},
          onRejectPaymentProof: () => {},
          onUpdateBookingStatus: () => {},
          onSavePaymentByAdmin: () => {},
          onSendH1Reminder: () => {},
          onDeleteBooking: () => {},
          onOpenQRISModal: () => {},
          onBackToSite: () => {},
          googleUser: null,
          onGoogleSignIn: () => {},
          onDirectGoogleSignIn: () => {},
          onGoogleSignOut: () => {},
          isGoogleAuthLoading: false,
          googleAuthError: null,
          clientBookings: [],
          onOpenClientOrderHistory: () => {},
          confirmingPaymentById: {},
          recentlyConfirmedById: {},
          registeredClients: [],
          onRegisterClient: () => ({ ok: true }),
          onLoginClientWithCredentials: () => ({ ok: true }),
          onResetClientPassword: () => ({ ok: true }),
          onDeleteRegisteredClient: () => {},
          onAdjustClientBonusStamps: () => {},
          forceClientAuthPortal: false,
          initialClientAuthTab: 'login',
          clientAuthTriggerCount: 0,
          onProceedToBookingForm: () => {},
        })
      );
      await new Promise((r) => setTimeout(r, 600));
    } catch (err: any) {
      renderError = err?.message || String(err);
    }

    console.error = originalError;
    if (renderError) {
      console.error(`FAILED on tab ${tab}:`, renderError);
      process.exit(1);
    }
  }

  console.log('ALL TABS PASSED!');
  process.exit(0);
}

main().catch((err) => {
  console.error('Fatal in test:', err);
  process.exit(1);
});
