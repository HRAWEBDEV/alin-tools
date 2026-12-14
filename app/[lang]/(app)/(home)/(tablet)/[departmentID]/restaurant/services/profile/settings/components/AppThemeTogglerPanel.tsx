'use client';
import {
	Drawer,
	DrawerContent,
	DrawerHeader,
	DrawerTitle,
} from '@/components/ui/drawer';
import { RiSettings4Fill } from 'react-icons/ri';
import BackBtn from './BackBtn';
import CloseButton from './CloseButton';
import AppThemeToggler from './AppThemeToggler';
import { getModeIcon } from '@/app/[lang]/(app)/utils/getModeIcons';
import { useTheme } from 'next-themes';
import { AppModes } from '@/theme/appModes';
import { useSettingsContext } from '../settingsContext';
import { useRestaurantShareDictionary } from '../../../share-dictionary/restaurantShareDictionaryContext';

export default function AppThemeTogglerPanel() {
	const { isOpen, activeView, closeSettings } = useSettingsContext();
	const { theme } = useTheme();
	const {
		restaurantShareDictionary: {
			components: { settings },
		},
	} = useRestaurantShareDictionary();

	return (
		<Drawer
			open={isOpen && activeView === 'themeToggler'}
			onOpenChange={(open) => {
				if (!open) closeSettings();
			}}
		>
			<DrawerContent className='min-h-svh p-4 [&_div.bg-muted]:bg-primary!'>
				<DrawerHeader className='px-2 flex-row items-center justify-between relative border-b border-border'>
					<DrawerTitle className='dark:text-gray-300 text-gray-600 sm:text-xl text-md flex items-center justify-start gap-4 px-0'>
						<div className='relative'>
							{getModeIcon(theme as AppModes, {
								className: 'size-12 text-pink-600',
							})}
							<RiSettings4Fill className='text-pink-400 size-6 absolute -left-1 -bottom-2 ' />
						</div>
						{settings.buttons.themeToggler}
					</DrawerTitle>
					<div className='flex items-center justify-center gap-2'>
						<BackBtn className='border-pink-600/80 hover:border-pink-600 dark:border-pink-600 text-pink-600 hover:text-pink-700' />
						<CloseButton className='border-pink-600/80 hover:border-pink-600 text-pink-600 hover:text-pink-800 ' />
					</div>
				</DrawerHeader>
				<AppThemeToggler />
			</DrawerContent>
		</Drawer>
	);
}
