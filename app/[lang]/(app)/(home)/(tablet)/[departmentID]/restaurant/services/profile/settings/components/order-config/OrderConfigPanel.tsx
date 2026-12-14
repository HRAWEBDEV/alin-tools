'use client';
import {
	Drawer,
	DrawerContent,
	DrawerHeader,
	DrawerTitle,
} from '@/components/ui/drawer';
import { RiSettings4Fill } from 'react-icons/ri';
import DishIcon from '@/app/[lang]/(app)/components/icons/DishIcon';
import BackBtn from '../BackBtn';
import CloseButton from '../CloseButton';
import OrderConfig from './OrderConfig';
import { useSettingsContext } from '../../settingsContext';
import { useRestaurantShareDictionary } from '../../../../share-dictionary/restaurantShareDictionaryContext';

export default function OrderConfigPanel() {
	const { isOpen, activeView, closeSettings } = useSettingsContext();
	const {
		restaurantShareDictionary: {
			components: { settings },
		},
	} = useRestaurantShareDictionary();

	return (
		<Drawer
			open={isOpen && activeView === 'orderConfig'}
			onOpenChange={(open) => {
				if (!open) closeSettings();
			}}
		>
			<DrawerContent className='min-h-svh p-4 [&_div.bg-muted]:bg-primary!'>
				<DrawerHeader className='px-0 flex-row items-center justify-between relative border-b border-border'>
					<DrawerTitle className='dark:text-gray-300 text-gray-600 sm:text-xl text-md flex items-center justify-start gap-4 px-0'>
						<div className='relative'>
							<DishIcon className='text-primary size-12' />
							<RiSettings4Fill className='text-primary size-6 absolute -left-1.5 -bottom-1.5' />
						</div>
						{settings.buttons.orderConfig}
					</DrawerTitle>
					<div className='flex items-center justify-center gap-2'>
						<BackBtn className='text-primary/80  hover:text-primary dark:border-primary border-primary' />
						<CloseButton className='text-primary/80  hover:text-primary dark:border-primary border-primary' />
					</div>
				</DrawerHeader>
				<OrderConfig />
			</DrawerContent>
		</Drawer>
	);
}
