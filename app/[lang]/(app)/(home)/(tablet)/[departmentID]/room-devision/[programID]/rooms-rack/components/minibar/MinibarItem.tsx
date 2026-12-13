'use client';
import { type RoomsRackDictionary } from '@/internalization/app/dictionaries/(tablet)/room-devision/rooms-rack/dictionary';
import { MdTouchApp } from 'react-icons/md';
import { useCurrencyFormatter } from '@/hooks/useCurrencyFormatter';
import { FaPlus, FaMinus } from 'react-icons/fa';
import { type ItemProgram } from '../../services/minbar-costs/minibarCostsApiActions';
import { calculateInvoiceTotalValue } from '../../utils/guest-expenses/invoiceCalculator';
import { type SaveInvoicePackage } from '../../services/guest-expenses/guestExpensesApiActions';

export default function MinibarItem({
 dic,
 item,
 invoices,
 onUpdateInvoiceItemCount,
}: {
 dic: RoomsRackDictionary;
 item: ItemProgram;
 invoices: SaveInvoicePackage[];
 onUpdateInvoiceItemCount: (itemID: number, count: number) => unknown;
}) {
 const { format } = useCurrencyFormatter();
 const targetInvoice = invoices.find(
  (invoice) => invoice.itemID === item.itemID,
 );

 const itemCount = targetInvoice ? targetInvoice.amount : 0;
 const sValue = itemCount ? item.price * itemCount : 0;
 const itemService = (((sValue || 0) - (0 || 0)) * item.serviceRate) / 100;
 const itemTax =
  (((sValue || 0) - (0 || 0) + itemService) * item.taxRate) / 100;

 return (
  <>
   <button
    data-picked={itemCount > 0}
    className='border border-border rounded-md p-2 px-3 bg-neutral-100 dark:bg-neutral-900 relative isolate pe-12! data-[picked="true"]:border-secondary data-[picked="true"]:bg-teal-500/10'
   >
    <div className='absolute bottom-0 end-0 -z-1 opacity-60'>
     <MdTouchApp className='size-24 text-neutral-200 dark:text-neutral-800' />
    </div>
    <div className='flex flex-wrap justify-between gap-1 mb-1'>
     <div>
      <span className='text-sm text-neutral-600 dark:text-neutral-400'>
       {dic.invoiceDetails.code}:{' '}
      </span>
      <span className='font-medium text-lg'>{item.itemCode}</span>
     </div>
    </div>
    <div className='flex items-center justify-between gap-2 whitespace-nowrap'>
     <p className='text-md mb-1 font-medium text-primary text-start grow overflow-hidden text-ellipsis'>
      {item.itemName}
     </p>
    </div>
    <div className='grid'>
     <div className='flex flex-wrap gap-1 items-center'>
      <span className='text-sm text-neutral-600 dark:text-neutral-400 basis-16 text-start'>
       {dic.invoiceDetails.amount}:{' '}
      </span>
      <span className='font-medium'>{itemCount}</span>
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
    </div>
   </button>
  </>
 );
}
