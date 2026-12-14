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
import { BedDouble } from 'lucide-react';
import { appVersion } from '@/services/base-config/baseConfigContext';
import { useSettingsContext } from '../settingsContext';
import { useRoomDevisionShareDictionary } from '../../../share-dictionary/roomDevisionShareDictionaryContext';

export default function SettingsMenu() {
	const { isOpen, activeView, setActiveView, closeSettings } =
		useSettingsContext();
	const {
		roomDevisionShareDictionary: {
			components: { settings },
		},
	} = useRoomDevisionShareDictionary();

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
							className='text-base p-4 px-8 w-full justify-start h-[unset] gap-4 items-center text-primary hover:text-primary/80 hover:bg-primary/10 transition-colors'
							onClick={() => setActiveView('rackRooms')}
						>
							<BedDouble className='size-8' />
							<span>{settings.buttons.rackRooms}</span>
						</Button>
					</li>
				</motion.ul>
			</DrawerContent>
		</Drawer>
	);
}
