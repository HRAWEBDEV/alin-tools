import { OutOfContext } from '@/utils/OutOfContext';
import { use, createContext, Dispatch, SetStateAction } from 'react';
import { type RackRoomsConfig } from './utils/RackRoomsConfigSetting';

export type ActiveView = 'rackRooms';

interface Settings {
	isOpen: boolean;
	toggleIsOpen: () => void;
	closeSettings: () => void;
	activeView: ActiveView | null;
	setActiveView: Dispatch<SetStateAction<ActiveView | null>>;
	rackRoomsConfigSetup: {
		rackRoomsConfig: RackRoomsConfig;
		onChangeRackRoomsConfig: <T extends keyof RackRoomsConfig>(
			key: T,
			value: RackRoomsConfig[T],
		) => unknown;
	};
}

const SettingsContext = createContext<null | Settings>(null);

function useSettingsContext(): Settings {
	const val = use(SettingsContext);
	if (!val) throw new OutOfContext('SettingsContext');
	return val;
}

export type { Settings };
export { SettingsContext, useSettingsContext };
