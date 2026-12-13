import { axios } from '@/app/[lang]/(app)/utils/defaultAxios';
import { type ItemProgram } from '../guest-expenses/guestExpensesApiActions';

const getItemProgramsApi = '/Reception/RoomGuestCost/GetTotalItemPrograms';

function getMinibarItemPrograms({
 programID,
 signal,
 searchText,
}: {
 programID: string;
 signal: AbortSignal;
 searchText?: string;
}) {
 const searchParams = new URLSearchParams([
  ['programID', programID],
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
function applyNoMinibar({ registerID }: { registerID: number }) {
 return axios.post(
  `Reception/RoomGuestCost/SaveEmptyMinibar?registerID=${registerID}`,
 );
}

export type { ItemProgram };
export { getItemProgramsApi, getMinibarItemPrograms, applyNoMinibar };
