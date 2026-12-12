import { type RoomsRackDictionary } from '@/internalization/app/dictionaries/(tablet)/room-devision/rooms-rack/dictionary';
import {
 Dialog,
 DialogHeader,
 DialogTitle,
 DialogContent,
} from '@/components/ui/dialog';
import { useQuery } from '@tanstack/react-query';
import {
 getItemProgramsApi,
 getMinibarItemPrograms,
} from '../../services/minbar-costs/minibarCostsApiActions';

export default function MinibarCostsDialog({
 dic,
 open,
 onChangeOpen,
 roomLabel,
}: {
 dic: RoomsRackDictionary;
 open: boolean;
 roomLabel: string;
 onChangeOpen: (state: boolean) => unknown;
}) {
 const {} = useQuery({
  queryKey: [getItemProgramsApi],
  async queryFn() {},
 });

 return (
  <Dialog open={open} onOpenChange={onChangeOpen}>
   <DialogContent className='w-full h-full max-sm:rounded-none max-w-[unset]! sm:w-[min(98%,70rem)] gap-0 p-0 sm:h-[95svh] overflow-hidden flex flex-col'>
    <DialogHeader className='p-4 border-b border-border'>
     <DialogHeader>
      <DialogTitle className='text-lg'>
       {dic.minibarCosts.title} _ {dic.minibarCosts.roomLabel}:{' '}
       <span className='text-primary text-xl'>{roomLabel}</span>
      </DialogTitle>
     </DialogHeader>
    </DialogHeader>
    <div className='p-2 px-4 grow overflow-auto flex flex-col [&]:[--top-offset:3.75rem]'></div>
   </DialogContent>
  </Dialog>
 );
}
