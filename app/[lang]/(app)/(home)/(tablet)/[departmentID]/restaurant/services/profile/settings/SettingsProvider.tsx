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
	type OrderConfig,
	defaultStorageOrderConfig,
	getStorageOrderConfig,
	setStorageOrderConfig,
} from './utils/OrderConfigSetting';
import {
	type SalonsConfig,
	defaultStorageSalonsConfig,
	displayModeOptions,
	getStorageSalonsConfig,
	setStorageSalonsConfig,
} from './utils/SalonsConfigSetting';
import SettingsMenu from './components/SettingsMenu';

const OrderConfigPanel = dynamic(
	() => import('./components/order-config/OrderConfigPanel'),
	{
		loading: () => <SpinnerLoading />,
	},
);
const SalonsConfigPanel = dynamic(
	() => import('./components/salons-config/SalonsConfigPanel'),
	{
		loading: () => <SpinnerLoading />,
	},
);
const ThemeTogglerPanel = dynamic(
	() => import('./components/AppThemeTogglerPanel'),
	{
		loading: () => <SpinnerLoading />,
	},
);

export default function SettingsProvider({
	children,
}: {
	children: ReactNode;
}) {
	const [orderConfig, setOrderConfig] = useState(() => {
		if (typeof window !== 'undefined') {
			return getStorageOrderConfig();
		}
		return defaultStorageOrderConfig;
	});

	const [salonsConfig, setSalonsConfig] = useState(() => {
		if (typeof window !== 'undefined') {
			return getStorageSalonsConfig();
		}
		return defaultStorageSalonsConfig;
	});

	const [tempDisplayMode, setTempDisplayMode] = useState(() => {
		if (typeof window !== 'undefined') {
			return getStorageSalonsConfig();
		}
		return defaultStorageSalonsConfig;
	});

	const [isOpen, setIsOpen] = useState(false);
	const [activeView, setActiveView] = useState<ActiveView | null>(null);

	function handleChangeOrderConfig<T extends keyof OrderConfig>(
		key: T,
		value: OrderConfig[T],
	) {
		const newConfig = {
			...orderConfig,
			[key]: value,
		};
		setOrderConfig(newConfig);
		setStorageOrderConfig(newConfig);
	}

	function handleChangeSalonsConfig<T extends keyof SalonsConfig>(
		key: T,
		value: SalonsConfig[T],
	) {
		const newConfig = {
			...salonsConfig,
			[key]: value,
		};
		setSalonsConfig(newConfig);
		setStorageSalonsConfig(newConfig);
		setTempDisplayMode(newConfig);
	}

	function toggleIsOpen() {
		setIsOpen(!isOpen);
	}

	function closeSettings() {
		setActiveView(null);
		setIsOpen(false);
	}

	function handleToggleDisplayMode(type: (typeof displayModeOptions)[number]) {
		setTempDisplayMode((prev) => ({ ...prev, displayMode: type }));
	}
	function handleToggleBoldStyle(boldStyle: SalonsConfig['boldStyle']) {
		setTempDisplayMode((prev) => ({ ...prev, boldStyle }));
	}

	const ctx: Settings = {
		isOpen,
		toggleIsOpen,
		closeSettings,
		activeView,
		setActiveView,
		orderConfigSetup: {
			orderConfig,
			onChangeOrderConfig: handleChangeOrderConfig,
		},
		salonsConfigSetup: {
			salonsConfig,
			onChangeSalonsConfig: handleChangeSalonsConfig,
		},
		tempDisplayMode,
		handleToggleDisplayMode,
		handleToggleBoldStyle,
	};

	return (
		<SettingsContext.Provider value={ctx}>
			{children}
			<SettingsMenu />
			{activeView === 'themeToggler' && <ThemeTogglerPanel />}
			{activeView === 'orderConfig' && <OrderConfigPanel />}
			{activeView === 'salonsConfig' && <SalonsConfigPanel />}
		</SettingsContext.Provider>
	);
}
