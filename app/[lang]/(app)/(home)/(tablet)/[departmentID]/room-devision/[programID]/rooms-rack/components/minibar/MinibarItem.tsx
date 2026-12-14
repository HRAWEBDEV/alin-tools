'use client';
import { type RoomsRackDictionary } from '@/internalization/app/dictionaries/(tablet)/room-devision/rooms-rack/dictionary';
import { useCurrencyFormatter } from '@/hooks/useCurrencyFormatter';
import { FaPlus, FaMinus, FaRegCommentDots } from 'react-icons/fa';
import { type ItemProgram } from '../../services/minbar-costs/minibarCostsApiActions';
import { calculateInvoiceTotalValue } from '../../utils/guest-expenses/invoiceCalculator';
import { type SaveInvoicePackage } from '../../services/guest-expenses/guestExpensesApiActions';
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
import { Textarea } from '@/components/ui/textarea';
import { useState } from 'react';
import { InputGroupInput } from '@/components/ui/input-group';
import { NumericFormat } from 'react-number-format';

export default function MinibarItem({
 dic,
 item,
 invoices,
 onUpdateInvoiceItemCount,
 onUpdateInvoiceItemComment,
}: {
 dic: RoomsRackDictionary;
 item: ItemProgram;
 invoices: SaveInvoicePackage[];
 onUpdateInvoiceItemCount: (itemID: number, count: number) => unknown;
 onUpdateInvoiceItemComment: (itemID: number, comment: string) => unknown;
}) {
 const { format } = useCurrencyFormatter();
 const targetInvoice = invoices.find(
  (invoice) => invoice.itemID === item.itemID,
 );
 const [commentOpen, setCommentOpen] = useState(false);
 const [commentValue, setCommentValue] = useState('');

 const itemCount = targetInvoice ? targetInvoice.amount : 0;
 const sValue = itemCount ? item.price * itemCount : 0;
 const itemService = (((sValue || 0) - (0 || 0)) * item.serviceRate) / 100;
 const itemTax =
  (((sValue || 0) - (0 || 0) + itemService) * item.taxRate) / 100;

 return (
  <>
   <button
    data-picked={itemCount > 0}
    className='grid content-start border border-border rounded-md p-1 px-3 bg-neutral-100 dark:bg-neutral-900 relative isolate pe-12! data-[picked="true"]:border-secondary data-[picked="true"]:bg-teal-500/10'
   >
    <div className='flex flex-wrap justify-between gap-1 mb-0.5'>
     <div>
      <span className='text-sm text-neutral-600 dark:text-neutral-400'>
       {dic.invoiceDetails.code}:{' '}
      </span>
      <span className='font-medium text-sm'>{item.itemCode}</span>
     </div>
    </div>
    <div className='flex items-center justify-between gap-2 whitespace-nowrap'>
     <p className='text-sm mb-1 font-medium text-primary text-start grow whitespace-normal'>
      {item.itemName}
     </p>
    </div>
    <div className='grid'>
     <div className='flex flex-wrap gap-1 items-center text-sm'>
      <span className='text-neutral-600 dark:text-neutral-400 basis-16 text-start'>
       {dic.invoiceDetails.amount}:{' '}
      </span>
      <span className='font-medium w-12'>
       <NumericFormat
        decimalScale={0}
        allowNegative={false}
        min={0}
        className='px-1 border border-neutral-500/30 rounded-md py-0 h-5 text-center'
        value={itemCount}
        onValueChange={({ floatValue }) => {
         onUpdateInvoiceItemCount(item.itemID, floatValue || 0);
        }}
        customInput={InputGroupInput}
       />
      </span>
     </div>
     <div className='flex flex-wrap gap-1 items-center'>
      <span className='text-sm text-neutral-600 dark:text-neutral-400 basis-16 text-start'>
       {dic.invoiceDetails.sValue}:{' '}
      </span>
      <p className='font-medium'>{format(sValue)}</p>
     </div>
     <div className='flex flex-wrap gap-1 items-center'>
      <span className='text-sm text-neutral-600 dark:text-neutral-400 basis-16 text-start'>
       {dic.invoiceDetails.discount}:{' '}
      </span>
      <p className='font-medium text-secondary'>0</p>
     </div>
     <div className='flex flex-wrap gap-1 items-center'>
      <span className='text-sm text-neutral-600 dark:text-neutral-400 basis-16 text-start'>
       {dic.invoiceDetails.service}:{' '}
      </span>
      <p className='font-medium text-destructive'>{format(itemService)}</p>
     </div>
     <div className='flex flex-wrap gap-1 items-center'>
      <span className='text-sm text-neutral-600 dark:text-neutral-400 basis-16 text-start'>
       {dic.invoiceDetails.tax}:{' '}
      </span>
      <p className='font-medium text-destructive'>{format(itemTax)}</p>
     </div>
     <div className='flex flex-wrap gap-1 items-center'>
      <span className='text-sm text-neutral-600 dark:text-neutral-400 basis-16 text-start'>
       {dic.invoiceDetails.totalPrice}:{' '}
      </span>
      <p className='font-medium text-primary'>
       {format(
        calculateInvoiceTotalValue({
         price: item.price,
         amount: itemCount,
         discount: 0,
         service: itemService,
         tax: itemTax,
        }),
       )}
      </p>
     </div>
    </div>
    <div className='absolute top-0 end-0 p-2 grid gap-4'>
     <div
      className='size-9 flex items-center justify-center border border-border rounded-full cursor-pointer text-secondary bg-secondary/5'
      onClick={() => {
       onUpdateInvoiceItemCount(item.itemID, itemCount + 1);
      }}
     >
      <FaPlus />
     </div>
     <div
      aria-disabled={itemCount === 0}
      data-disabled={itemCount === 0}
      className='size-9 flex items-center justify-center border border-border rounded-full cursor-pointer text-destructive bg-destructive/5 data-[disabled="true"]:bg-neutral-500/10 data-[disabled="true"]:text-neutral-500'
      onClick={() => {
       if (itemCount === 0) return;
       onUpdateInvoiceItemCount(item.itemID, itemCount - 1);
      }}
     >
      <FaMinus />
     </div>
     {targetInvoice && (
      <Dialog
       open={commentOpen}
       onOpenChange={(state) => {
        if (state) {
         setCommentValue(targetInvoice.comment ?? '');
        }
        setCommentOpen(state);
       }}
      >
       <DialogTrigger asChild>
        <div
         data-commented={!!targetInvoice.comment}
         className='size-9 flex items-center justify-center border border-border rounded-full cursor-pointer text-primary bg-primary/5 data-[commented="true"]:bg-primary data-[commented="true"]:text-primary-foreground data-[commented="true"]:border-primary'
        >
         <FaRegCommentDots />
        </div>
       </DialogTrigger>
       <DialogContent className='p-0 gap-0 max-w-[unset]! sm:w-[min(98%,28rem)]'>
        <DialogHeader className='p-4 border-b border-border'>
         <DialogTitle className='text-lg'>
          {dic.minibarCosts.comment}
         </DialogTitle>
        </DialogHeader>
        <div className='p-4'>
         <Textarea
          value={commentValue}
          onChange={(e) => setCommentValue(e.target.value)}
          placeholder={dic.minibarCosts.commentPlaceholder}
         />
        </div>
        <DialogFooter className='p-4 border-t border-border'>
         <DialogClose asChild>
          <Button className='sm:w-24' variant='outline'>
           {dic.minibarCosts.cancel}
          </Button>
         </DialogClose>
         <DialogClose asChild>
          <Button
           className='sm:w-24'
           onClick={() => {
            onUpdateInvoiceItemComment(item.itemID, commentValue);
           }}
          >
           {dic.minibarCosts.confirm}
          </Button>
         </DialogClose>
        </DialogFooter>
       </DialogContent>
      </Dialog>
     )}
    </div>
   </button>
  </>
 );
}
