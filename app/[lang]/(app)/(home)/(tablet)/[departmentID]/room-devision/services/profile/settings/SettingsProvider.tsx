'use client';
import { ReactNode, useState } from 'react';
import {
	SettingsContext,
	type Settings,
	type ActiveView,
} from './settingsContext';
import dynamic from 'next/dynamic';
import SpinnerLoading from './components/SpinnerLoading';
import {
	type RackRoomsConfig,
	defaultStorageRackRoomsConfig,
	getStorageRackRoomsConfig,
	setStorageRackRoomsConfig,
} from './utils/RackRoomsConfigSetting';
import SettingsMenu from './components/SettingsMenu';

const RackRoomsPanel = dynamic(
	() => import('./components/rack-rooms/RackRoomsPanel'),
	{
		loading: () => <SpinnerLoading />,
	},
);

export default function SettingsProvider({
	children,
}: {
	children: ReactNode;
}) {
	const [isOpen, setIsOpen] = useState(false);
	const [activeView, setActiveView] = useState<ActiveView | null>(null);

	const [rackRoomsConfig, setRackRoomsConfig] = useState(() => {
		if (typeof window !== 'undefined') {
			return getStorageRackRoomsConfig();
		}
		return defaultStorageRackRoomsConfig;
	});

	function handleChangeRackRoomsConfig<T extends keyof RackRoomsConfig>(
		key: T,
		value: RackRoomsConfig[T],
	) {
		const newConfig = {
			...rackRoomsConfig,
			[key]: value,
		};
		setRackRoomsConfig(newConfig);
		setStorageRackRoomsConfig(newConfig);
	}

	function toggleIsOpen() {
		setIsOpen(!isOpen);
	}

	function closeSettings() {
		setActiveView(null);
		setIsOpen(false);
	}

	const ctx: Settings = {
		isOpen,
		toggleIsOpen,
		closeSettings,
		activeView,
		setActiveView,
		rackRoomsConfigSetup: {
			rackRoomsConfig,
			onChangeRackRoomsConfig: handleChangeRackRoomsConfig,
		},
	};

	return (
		<SettingsContext.Provider value={ctx}>
			{children}
			<SettingsMenu />
			{activeView === 'rackRooms' && <RackRoomsPanel />}
		</SettingsContext.Provider>
	);
}
