import { Sheet } from '../Sheet/Sheet';
import type { DeviceInfo } from '../../lib/platform';
import type { ManagerState } from './InstallationContext';
import { MethodsView } from './MethodsView';
import { ProfileView } from './ProfileView';
import { GuideView } from './GuideView';

interface InstallationSheetProps {
  state: ManagerState | null;
  device: DeviceInfo;
  onClose: () => void;
  onBack: () => void;
  onNavigate: (next: ManagerState) => void;
}

export function InstallationSheet({
  state,
  device,
  onClose,
  onBack,
  onNavigate,
}: InstallationSheetProps) {
  const app = state?.app;
  const isTall = state?.view === 'profile' || state?.view === 'guide';

  return (
    <Sheet
      open={Boolean(state && app)}
      onClose={onClose}
      size={isTall ? 'tall' : 'default'}
      ariaLabel={app ? `Установка приложения ${app.name}` : 'Установка приложения'}
    >
      {state && app ? (
        state.view === 'methods' ? (
          <MethodsView
            key="methods"
            app={app}
            device={device}
            onClose={onClose}
            onNavigate={onNavigate}
          />
        ) : state.view === 'profile' ? (
          <ProfileView key="profile" app={app} onBack={onBack} />
        ) : (
          <GuideView
            key={`guide-${state.methodType ?? 'guide'}`}
            app={app}
            device={device}
            methodType={state.methodType ?? 'guide'}
            onBack={onBack}
          />
        )
      ) : null}
    </Sheet>
  );
}
