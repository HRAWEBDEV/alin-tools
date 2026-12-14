'use client';
import {
	Drawer,
	DrawerClose,
	DrawerContent,
	DrawerHeader,
	DrawerTitle,
	DrawerTrigger,
} from '@/components/ui/drawer';
import { Button } from '@/components/ui/button';
import { Field, FieldLabel } from '@/components/ui/field';
import { Checkbox } from '@/components/ui/checkbox';
import { Spinner } from '@/components/ui/spinner';
import { motion } from 'motion/react';
import { RiSettings4Fill } from 'react-icons/ri';
import { FaRegTrashAlt } from 'react-icons/fa';
import { ChevronsUpDown } from 'lucide-react';
import { BedDouble } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { type Combo } from '../../../../../utils/apiTypes';
import {
	getInitialData,
	roomsRackBaseKey,
} from '../../../../../[programID]/rooms-rack/services/roomsRackApiActions';
import BackBtn from '../BackBtn';
import CloseButton from '../CloseButton';
import { useSettingsContext } from '../../settingsContext';
import { useRoomDevisionShareDictionary } from '../../../../share-dictionary/roomDevisionShareDictionaryContext';

function RackComboField({
	id,
	label,
	options,
	isLoading,
	value,
	onChange,
}: {
	id: string;
	label: string;
	options?: Combo[];
	isLoading: boolean;
	value: Combo | null;
	onChange: (value: Combo | null) => unknown;
}) {
	return (
		<Field>
			<FieldLabel htmlFor={id}>{label}</FieldLabel>
			<Drawer>
				<DrawerTrigger asChild>
					<Button
						id={id}
						variant='outline'
						role='combobox'
						className='justify-between h-11'
					>
						<span className='text-start grow overflow-hidden text-ellipsis'>
							{value?.value || ''}
						</span>
						<div className='flex gap-1 items-center -me-2'>
							{isLoading && <Spinner />}
							{value && (
								<Button
									type='button'
									variant={'ghost'}
									size={'icon'}
									onClick={(e) => {
										e.stopPropagation();
										onChange(null);
									}}
									className='text-rose-700 dark:text-rose-400'
								>
									<FaRegTrashAlt />
								</Button>
							)}
							<ChevronsUpDown className='opacity-50' />
						</div>
					</Button>
				</DrawerTrigger>
				<DrawerContent className='h-[min(80svh,35rem)]'>
					<DrawerHeader className='hidden'>
						<DrawerTitle>{label}</DrawerTitle>
					</DrawerHeader>
					<div className='p-4 pb-6 mb-6 border-b border-border flex flex-wrap justify-between gap-4'>
						<h1 className='text-xl font-medium text-neutral-600 dark:text-neutral-400'>
							{label}
						</h1>
					</div>
					<div>
						{options?.length ? (
							<ul>
								{options.map((item) => (
									<DrawerClose asChild key={item.key}>
										<li
											className='flex gap-1 items-center ps-6 py-2'
											onClick={() => {
												onChange(item);
											}}
										>
											<Checkbox
												className='size-6'
												checked={value?.key === item.key}
											/>
											<Button
												tabIndex={-1}
												variant='ghost'
												className='w-full justify-start h-auto text-lg'
											>
												<span>{item.value}</span>
											</Button>
										</li>
									</DrawerClose>
								))}
							</ul>
						) : null}
					</div>
				</DrawerContent>
			</Drawer>
		</Field>
	);
}

export default function RackRoomsPanel() {
	const { isOpen, activeView, closeSettings } = useSettingsContext();
	const {
		rackRoomsConfigSetup: {
			rackRoomsConfig: { building, floor },
			onChangeRackRoomsConfig,
		},
	} = useSettingsContext();
	const {
		roomDevisionShareDictionary: {
			components: { settings },
		},
	} = useRoomDevisionShareDictionary();

	const { data: initData, isLoading: initDataIsLoading } = useQuery({
		staleTime: 'static',
		queryKey: [roomsRackBaseKey, 'init-data'],
		async queryFn({ signal }) {
			const res = await getInitialData({ signal });
			return res.data;
		},
	});

	return (
		<Drawer
			open={isOpen && activeView === 'rackRooms'}
			onOpenChange={(open) => {
				if (!open) closeSettings();
			}}
		>
			<DrawerContent className='min-h-svh p-4 [&_div.bg-muted]:bg-primary!'>
				<DrawerHeader className='px-0 flex-row items-center justify-between relative border-b border-border'>
					<DrawerTitle className='dark:text-gray-300 text-gray-600 sm:text-xl text-md flex items-center justify-start gap-4 px-0'>
						<div className='relative'>
							<BedDouble className='text-primary size-12' />
							<RiSettings4Fill className='text-primary size-6 absolute -left-1.5 -bottom-1.5' />
						</div>
						{settings.buttons.rackRooms}
					</DrawerTitle>
					<div className='flex items-center justify-center gap-2'>
						<BackBtn className='text-primary/80  hover:text-primary dark:border-primary border-primary' />
						<CloseButton className='text-primary/80  hover:text-primary dark:border-primary border-primary' />
					</div>
				</DrawerHeader>
				<motion.div
					initial={{ y: 100, opacity: 0 }}
					animate={{ y: 0, opacity: 1 }}
					transition={{ duration: 0.3 }}
					className='grid grid-cols-1 gap-5 p-4 pt-2 overflow-y-auto overflow-x-hidden'
				>
					<RackComboField
						id='rack-rooms-building'
						label={settings.components.rackRooms.building}
						options={initData?.buildings}
						isLoading={initDataIsLoading}
						value={building}
						onChange={(newBuilding) =>
							onChangeRackRoomsConfig('building', newBuilding)
						}
					/>
					<RackComboField
						id='rack-rooms-floor'
						label={settings.components.rackRooms.floor}
						options={initData?.floors}
						isLoading={initDataIsLoading}
						value={floor}
						onChange={(newFloor) => onChangeRackRoomsConfig('floor', newFloor)}
					/>
				</motion.div>
			</DrawerContent>
		</Drawer>
	);
}
