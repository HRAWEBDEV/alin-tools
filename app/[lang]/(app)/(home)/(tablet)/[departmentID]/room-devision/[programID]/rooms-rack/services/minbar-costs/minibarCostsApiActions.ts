import { axios } from '@/app/[lang]/(app)/utils/defaultAxios';
import { type ItemProgram } from '../guest-expenses/guestExpensesApiActions';

const getItemProgramsApi = '/Reception/RoomGuestCost/GetTotalItemPrograms';

function getMinibarItemPrograms({
 programID,
 signal,
 searchText,
}: {
 programID: number;
 signal: AbortSignal;
 searchText?: string;
}) {
 const searchParams = new URLSearchParams([
  ['programID', programID.toString()],
  ['itemType', '3'],
 ]);
 if (searchText) searchParams.set('searchText', searchText);

 return axios.get<ItemProgram[]>(
  `${getItemProgramsApi}?${searchParams.toString()}`,
  {
   signal,
  },
 );
}

export type { ItemProgram };
export { getItemProgramsApi, getMinibarItemPrograms };
