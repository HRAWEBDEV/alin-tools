'use client';
import {
	Drawer,
	DrawerContent,
	DrawerHeader,
	DrawerTitle,
} from '@/components/ui/drawer';
import { RiSettings4Fill } from 'react-icons/ri';
import DinnerIcon from '@/app/[lang]/(app)/components/icons/DinnerIcon';
import BackBtn from '../BackBtn';
import CloseButton from '../CloseButton';
import SalonsConfig from './SalonsConfig';
import { useSettingsContext } from '../../settingsContext';
import { useRestaurantShareDictionary } from '../../../../share-dictionary/restaurantShareDictionaryContext';

export default function SalonsConfigPanel() {
	const { isOpen, activeView, closeSettings } = useSettingsContext();
	const {
		restaurantShareDictionary: {
			components: { settings },
		},
	} = useRestaurantShareDictionary();

	return (
		<Drawer
			open={isOpen && activeView === 'salonsConfig'}
			onOpenChange={(open) => {
				if (!open) closeSettings();
			}}
		>
			<DrawerContent className='min-h-svh p-4 [&_div.bg-muted]:bg-primary!'>
				<DrawerHeader className='px-2 flex-row items-center justify-between relative border-b border-border'>
					<DrawerTitle className='dark:text-gray-300 text-gray-600 sm:text-xl text-md flex items-center justify-start gap-4 px-0'>
						<div className='relative'>
							<DinnerIcon className='text-orange-600 hover:text-orange-500 size-12' />
							<RiSettings4Fill className='text-orange-600 size-6 absolute -left-1.5 -bottom-1.5' />
						</div>
						{settings.buttons.salonsConfig}
					</DrawerTitle>
					<div className='flex items-center justify-center gap-2'>
						<BackBtn className='border-orange-600 hover:border-orange-500 dark:border-orange-500 text-orange-600 hover:text-orange-700' />
						<CloseButton className='border-orange-600 hover:border-orange-500 dark:border-orange-500 text-orange-600 hover:text-orange-700' />
					</div>
				</DrawerHeader>
				<SalonsConfig />
			</DrawerContent>
		</Drawer>
	);
}
