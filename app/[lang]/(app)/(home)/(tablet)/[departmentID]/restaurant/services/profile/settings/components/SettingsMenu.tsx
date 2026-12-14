'use client';
import {
	Drawer,
	DrawerContent,
	DrawerHeader,
	DrawerTitle,
} from '@/components/ui/drawer';
import { Button } from '@/components/ui/button';
import { motion } from 'motion/react';
import { RiSettings4Fill } from 'react-icons/ri';
import DishIcon from '@/app/[lang]/(app)/components/icons/DishIcon';
import DinnerIcon from '@/app/[lang]/(app)/components/icons/DinnerIcon';
import { getModeIcon } from '@/app/[lang]/(app)/utils/getModeIcons';
import { useTheme } from 'next-themes';
import { AppModes } from '@/theme/appModes';
import { appVersion } from '@/services/base-config/baseConfigContext';
import { useSettingsContext } from '../settingsContext';
import { useRestaurantShareDictionary } from '../../../share-dictionary/restaurantShareDictionaryContext';

export default function SettingsMenu() {
	const { isOpen, activeView, setActiveView, closeSettings } =
		useSettingsContext();
	const { theme } = useTheme();
	const {
		restaurantShareDictionary: {
			components: { settings },
		},
	} = useRestaurantShareDictionary();

	return (
		<Drawer
			open={isOpen && activeView === null}
			onOpenChange={(open) => {
				if (!open) closeSettings();
			}}
		>
			<DrawerContent className='min-h-[400px] p-4 [&_div.bg-muted]:bg-primary!'>
				<DrawerHeader className='px-0 relative border-b border-border'>
					<DrawerTitle className='dark:text-gray-300 text-gray-600 sm:text-xl text-md flex items-center justify-start gap-4 px-8'>
						<RiSettings4Fill className='text-gray-400 size-12' />
						<div>
							{settings.title} <span className='text-sm'>(v{appVersion})</span>
						</div>
					</DrawerTitle>
				</DrawerHeader>
				<motion.ul
					initial={{ x: 200, y: 10, opacity: 0 }}
					animate={{ x: 0, y: 0, opacity: 1 }}
					transition={{ duration: 0.3 }}
				>
					<li>
						<Button
							variant='ghost'
							size={'icon-lg'}
							className='text-base text-pink-600 hover:text-pink-500 hover:bg-pink-600/10 p-4 px-8 w-full justify-start h-[unset] gap-4 items-center  transition-colors'
							onClick={() => setActiveView('themeToggler')}
						>
							{getModeIcon(theme as AppModes, { className: 'size-8' })}
							<span>{settings.buttons.themeToggler}</span>
						</Button>
					</li>
					<li>
						<Button
							variant='ghost'
							size={'icon-lg'}
							className='text-base p-4 px-8 w-full justify-start h-[unset] gap-4 items-center text-primary hover:text-primary/80 hover:bg-primary/10 transition-colors'
							onClick={() => setActiveView('orderConfig')}
						>
							<DishIcon className='size-8' />
							<span>{settings.buttons.orderConfig}</span>
						</Button>
					</li>
					<li>
						<Button
							variant='ghost'
							size={'icon-lg'}
							className='text-base p-4 px-8 w-full justify-start h-[unset] gap-4 items-center text-orange-600 hover:text-orange-500 hover:bg-orange-600/10 transition-colors'
							onClick={() => setActiveView('salonsConfig')}
						>
							<DinnerIcon className='size-8' />
							<span>{settings.buttons.salonsConfig}</span>
						</Button>
					</li>
				</motion.ul>
			</DrawerContent>
		</Drawer>
	);
}
