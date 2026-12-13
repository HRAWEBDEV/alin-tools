import { type RoomsRackDictionary } from '@/internalization/app/dictionaries/(tablet)/room-devision/rooms-rack/dictionary';
import MinibarItem from './MinibarItem';
import { type ItemProgram } from '../../services/minbar-costs/minibarCostsApiActions';
import { type SaveInvoicePackage } from '../../services/guest-expenses/guestExpensesApiActions';

export default function MinibarList({
 dic,
 items,
 invoices,
 onUpdateInvoiceItemCount,
}: {
 dic: RoomsRackDictionary;
 items: ItemProgram[];
 invoices: SaveInvoicePackage[];
 onUpdateInvoiceItemCount: (itemID: number, count: number) => unknown;
}) {
 return (
  <div className='grid gap-2 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:md:grid-cols-4 pb-4'>
   {items.map((item) => (
    <MinibarItem
     onUpdateInvoiceItemCount={onUpdateInvoiceItemCount}
     invoices={invoices}
     key={item.id}
     dic={dic}
     item={item}
    />
   ))}
  </div>
 );
}
