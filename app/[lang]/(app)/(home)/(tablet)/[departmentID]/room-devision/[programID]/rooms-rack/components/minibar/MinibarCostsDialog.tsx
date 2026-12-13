'use client';
import { type RoomsRackDictionary } from '@/internalization/app/dictionaries/(tablet)/room-devision/rooms-rack/dictionary';
import {
 Dialog,
 DialogHeader,
 DialogTitle,
 DialogFooter,
 DialogContent,
 DialogTrigger,
 DialogClose,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useQuery, useMutation } from '@tanstack/react-query';
import {
 getItemProgramsApi,
 getMinibarItemPrograms,
 applyNoMinibar,
} from '../../services/minbar-costs/minibarCostsApiActions';
import MinibarList from './MinibarList';
import MinibarInvoiceTotals from './MinibarInvoiceTotals';
import LinearLoading from '@/app/[lang]/(app)/components/LinearLoading';
import UnExpectedError from '@/app/[lang]/(app)/components/UnExpectedError';
import { Field } from '@/components/ui/field';
import {
 InputGroup,
 InputGroupAddon,
 InputGroupInput,
} from '@/components/ui/input-group';
import { FaSearch } from 'react-icons/fa';
import { useMemo, useState, useRef } from 'react';
import { useDebouncedValue } from '@tanstack/react-pacer';
import { type SaveInvoicePackage } from '../../services/guest-expenses/guestExpensesApiActions';
import { FaShoppingBasket } from 'react-icons/fa';
import { Badge } from '@/components/ui/badge';
import NoItemFound from '@/app/[lang]/(app)/components/NoItemFound';
import {
 Tooltip,
 TooltipTrigger,
 TooltipContent,
} from '@/components/ui/tooltip';
import { BiError } from 'react-icons/bi';
import { Spinner } from '@/components/ui/spinner';
import { saveGuestInvoices } from '../../services/guest-expenses/guestExpensesApiActions';
import { AxiosError } from 'axios';
import { toast } from 'sonner';

export default function MinibarCostsDialog({
 dic,
 open,
 onChangeOpen,
 roomLabel,
 program,
 registerID,
 roomID,
}: {
 dic: RoomsRackDictionary;
 open: boolean;
 roomLabel: string;
 registerID: number;
 roomID: number;
 program: string;
 onChangeOpen: (state: boolean) => unknown;
}) {
 const editDate = useRef(new Date());
 const [searchValue, setSearchValue] = useState('');
 const [showSelectedInvoices, setShowSelectedInvoices] = useState(false);
 const [dbSearchValue] = useDebouncedValue(searchValue, {
  wait: 300,
 });
 const [invoiceItems, setInvoiceItems] = useState<SaveInvoicePackage[]>([]);

 const invoiceItemsMap = useMemo(() => {
  return new Map(
   invoiceItems.map((item) => {
    return [item.itemID, item];
   }),
  );
 }, [invoiceItems]);

 const {
  data: itemPrograms,
  isFetching: isFetchingItemPrograms,
  isError: isErrorItemPrograms,
  isSuccess: isSuccessItemPrograms,
 } = useQuery({
  queryKey: [getItemProgramsApi, program],
  async queryFn({ signal }) {
   const result = await getMinibarItemPrograms({
    signal,
    programID: program,
   });
   return result.data;
  },
 });

 const { mutate: confirmNoMinibar, isPending: isPendingNoMinibar } =
  useMutation({
   mutationFn() {
    return applyNoMinibar({ registerID });
   },
   onSuccess() {
    onChangeOpen(false);
   },
   onError(err: AxiosError<string>) {
    toast.error(err.response?.data);
   },
  });

 const { mutate: confirmMinibar, isPending: isPendingConfirmMinibar } =
  useMutation({
   mutationFn() {
    return saveGuestInvoices({
     registerID,
     invoices: invoiceItems,
     orderID: null,
    });
   },
   onSuccess() {
    onChangeOpen(false);
   },
   onError(err: AxiosError<string>) {
    toast.error(err.response?.data);
   },
  });

 const visibleItemPrograms = useMemo(() => {
  if (!isSuccessItemPrograms) return itemPrograms || [];
  return itemPrograms.filter((item) => {
   let showItem = true;
   if (dbSearchValue) {
    showItem = !!item.itemName?.includes(dbSearchValue);
   }
   if (showSelectedInvoices) {
    showItem = !!invoiceItemsMap.has(item.itemID);
   }
   return showItem;
  });
 }, [
  dbSearchValue,
  isSuccessItemPrograms,
  itemPrograms,
  invoiceItemsMap,
  showSelectedInvoices,
 ]);

 function handleUpdateInvoiceItemCount(itemID: number, count: number) {
  setInvoiceItems((pre) => {
   if (!count) return pre.filter((item) => item.itemID !== itemID);
   const itemProgram = itemPrograms?.find((item) => item.itemID === itemID);
   if (!itemProgram) return pre;
   const sValue = itemProgram.price * count;
   const itemService =
    (((sValue || 0) - (0 || 0)) * itemProgram.serviceRate) / 100;
   const itemTax =
    (((sValue || 0) - (0 || 0) + itemService) * itemProgram.taxRate) / 100;
   const updatedInvoice = {
    id: 0,
    discount: 0,
    itemCode: itemProgram.itemCode,
    itemID: itemProgram.itemID,
    amount: count,
    sValue: sValue || 0,
    arzID: itemProgram.arzID,
    service: itemService,
    serviceRate: itemProgram.serviceRate,
    taxRate: itemProgram.taxRate,
    tax: itemTax,
    programID: itemProgram.programID,
    refProgramID: itemProgram.programID,
    dateTimeDateTimeOffset: editDate.current.toISOString(),
    roomingDateTimeOffset: null,
    registerID,
    roomID,
    comment: null,
   };
   const itemProgramExist = pre.find((item) => item.itemID === itemID);
   return itemProgramExist
    ? pre.map((item) => {
       if (item.itemID === itemID) {
        return {
         id: 0,
         discount: 0,
         itemCode: itemProgram.itemCode,
         itemID: itemProgram.itemID,
         amount: count,
         sValue: sValue || 0,
         arzID: itemProgram.arzID,
         service: itemService,
         serviceRate: itemProgram.serviceRate,
         taxRate: itemProgram.taxRate,
         tax: itemTax,
         programID: itemProgram.programID,
         refProgramID: itemProgram.programID,
         dateTimeDateTimeOffset: editDate.current.toISOString(),
         roomingDateTimeOffset: null,
         registerID,
         roomID,
         comment: null,
        };
       }
       return item;
      })
    : [...pre, updatedInvoice];
  });
 }

 function handleUpdateInvoiceItemComment(itemID: number, comment: string) {
  setInvoiceItems((pre) =>
   pre.map((item) => {
    if (item.itemID === itemID) {
     return { ...item, comment };
    }
    return item;
   }),
  );
 }

 const pendAction = isPendingNoMinibar || isPendingConfirmMinibar;

 return (
  <Dialog
   open={open}
   onOpenChange={(state) => {
    if (pendAction) return;
    onChangeOpen(state);
   }}
  >
   <DialogContent className='w-full h-full max-sm:rounded-none max-w-[unset]! sm:w-[min(98%,70rem)] gap-0 p-0 sm:h-[95svh] overflow-hidden flex flex-col'>
    <DialogHeader className='p-4 border-b border-border'>
     <DialogHeader>
      <DialogTitle className='text-lg'>
       {dic.minibarCosts.title} _ {dic.minibarCosts.roomLabel}:{' '}
       <span className='text-primary text-xl'>{roomLabel}</span>
      </DialogTitle>
     </DialogHeader>
    </DialogHeader>
    {isErrorItemPrograms ? (
     <UnExpectedError />
    ) : (
     <div className='pb-2 px-4 grow overflow-auto flex flex-col'>
      {isFetchingItemPrograms && <LinearLoading />}
      <div className='bg-background sticky top-0 p-2 px-0 z-1 flex justify-between gap-4 items-center'>
       <div className='grid grid-cols-[minmax(0rem,20rem)]'>
        <Field>
         <InputGroup>
          <InputGroupInput
           type='search'
           id='search'
           placeholder={dic.minibarCosts.search + ' ...'}
           value={searchValue}
           onChange={(e) => setSearchValue(e.target.value)}
          />
          <InputGroupAddon align='inline-start'>
           <FaSearch />
          </InputGroupAddon>
         </InputGroup>
        </Field>
       </div>
       <div className='flex gap-4'>
        <Tooltip>
         <TooltipTrigger asChild>
          <Button
           onClick={() => setShowSelectedInvoices((pre) => !pre)}
           variant={showSelectedInvoices ? 'default' : 'outline'}
           size='icon'
           className='relative'
          >
           <FaShoppingBasket className='size-5' />
           <Badge className='size-5 absolute -top-2 -start-2'>
            {invoiceItems.length}
           </Badge>
          </Button>
         </TooltipTrigger>
         <TooltipContent>
          {showSelectedInvoices
           ? dic.minibarCosts.showAllItems
           : dic.minibarCosts.showSelectedItems}
         </TooltipContent>
        </Tooltip>
        <Dialog>
         <DialogTrigger asChild>
          <Button variant='destructive' disabled={pendAction}>
           {dic.minibarCosts.noMinibar}
          </Button>
         </DialogTrigger>
         <DialogContent className='p-0 gap-0'>
          <DialogHeader className='p-4'>
           <DialogTitle className='hidden'></DialogTitle>
          </DialogHeader>
          <div className='p-4'>
           <div className='flex gap-1 items-center text-red-700 dark:text-red-400 font-medium'>
            <BiError className='size-12' />
            <p>{dic.minibarCosts.confirmNoMinibar}</p>
           </div>
          </div>
          <DialogFooter className='p-4'>
           <DialogClose asChild>
            <Button className='sm:w-24' variant='outline' disabled={pendAction}>
             {pendAction && <Spinner />}
             {dic.minibarCosts.cancel}
            </Button>
           </DialogClose>
           <DialogClose asChild>
            <Button
             className='sm:w-24'
             variant='destructive'
             disabled={pendAction}
             onClick={() => confirmNoMinibar()}
            >
             {pendAction && <Spinner />}
             {dic.minibarCosts.confirm}
            </Button>
           </DialogClose>
          </DialogFooter>
         </DialogContent>
        </Dialog>
       </div>
      </div>
      {isSuccessItemPrograms && (
       <>
        {!!visibleItemPrograms.length ? (
         <MinibarList
          dic={dic}
          invoices={invoiceItems}
          items={visibleItemPrograms}
          onUpdateInvoiceItemCount={handleUpdateInvoiceItemCount}
          onUpdateInvoiceItemComment={handleUpdateInvoiceItemComment}
         />
        ) : (
         <div>
          <NoItemFound />
         </div>
        )}
       </>
      )}
     </div>
    )}
    {showSelectedInvoices && (
     <MinibarInvoiceTotals dic={dic} invoices={invoiceItems} />
    )}
    <DialogFooter className='border-t border-border p-4 py-2'>
     <Button
      disabled={pendAction}
      variant={'outline'}
      className='sm:w-32'
      onClick={() => {
       if (pendAction) return;
       onChangeOpen(false);
      }}
     >
      {dic.minibarCosts.cancel}
     </Button>
     <Button
      className='sm:w-32'
      disabled={pendAction}
      onClick={() => {
       if (invoiceItems.length === 0) {
        toast.error(dic.minibarCosts.noItemSelected);
        return;
       }
       confirmMinibar();
      }}
     >
      {dic.minibarCosts.confirm}
     </Button>
    </DialogFooter>
   </DialogContent>
  </Dialog>
 );
}
