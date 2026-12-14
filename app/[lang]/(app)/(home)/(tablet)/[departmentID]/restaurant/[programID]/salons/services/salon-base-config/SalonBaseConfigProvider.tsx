'use client';
import { ReactNode, useCallback, useEffect, useState } from 'react';
import { type SalonsDictionary } from '@/internalization/app/dictionaries/(tablet)/restaurant/salons/dictionary';
import {
 type SalonBaseConfig,
 type TablesFilters,
 salonBaseConfigContext,
} from './salonBaseConfigContext';
import {
 type Table,
 type InitiData,
 getHallKey,
 getInitialData,
} from '../salonsApiActions';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useSearchParams, useRouter } from 'next/navigation';
import { useBaseConfig } from '@/services/base-config/baseConfigContext';
import * as signalR from '@microsoft/signalr';
import { getUserLoginToken } from '@/app/[lang]/(app)/login/utils/loginTokenManager';
import { getTablesReport } from '../../utils/getTablesReport';
import { getFilteredTables } from '../../utils/getfilteredTables';
import { useMainWrapperSetupContext } from '../../../../services/main-wrapper-setup/mainWrapperSetupContext';
import { BiError } from 'react-icons/bi';
import {
 Dialog,
 DialogContent,
 DialogHeader,
 DialogFooter,
 DialogClose,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { AxiosError } from 'axios';
import { toast } from 'sonner';
import { Spinner } from '@/components/ui/spinner';
import { closeOrder } from '../../../new-order/services/newOrderApiActions';
import { useUserInfoRouter } from '@/app/[lang]/(app)/login/services/userinfo-provider/UserInfoRouterContext';
import { useUserAccessibilityContext } from '@/app/[lang]/(app)/login/services/user-accessibility/userAccessibilityContext';
import {
 type SalonsSettings,
 defaultSalonsSettings,
 getSalonsSettings,
 saveSalonsSettings,
} from '../../utils/newSalonsSetting';
import TablePaymentModal from '../../components/table-payment/TablePaymentModal';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircleIcon } from 'lucide-react';

const salonsRefreshStaleTime = 1000 * 60; // per minute

export default function SalonBaseConfigProvider({
 children,
 dic,
}: {
 dic: SalonsDictionary;
 children: ReactNode;
}) {
 const router = useRouter();
 const searchQueries = useSearchParams();
 const showEmptyTablesQuery = searchQueries.get('showEmptyTables');
 const showOccupiedTablesQuery = searchQueries.get('showOccupiedTables');
 const showOutOfServiceTablesQuery = searchQueries.get(
  'showOutOfServiceTables',
 );
 const showReservedTablesQuery = searchQueries.get('showReservedTables');
 const hallName = searchQueries.get('hallName');
 const hallKey = searchQueries.get('hallKey');
 const { userAccessibility } = useUserAccessibilityContext();
 const { routeOwner, routeDepartment, routeProgram } = useUserInfoRouter();
 const { scrollToTop } = useMainWrapperSetupContext();
 const [tableFilters, setTableFilters] = useState<TablesFilters>({
  showEmptyTables: showEmptyTablesQuery !== 'false',
  showOccupiedTables: showOccupiedTablesQuery !== 'false',
  showOutOfServiceTables: showOutOfServiceTablesQuery !== 'false',
  showReservedTables: showReservedTablesQuery !== 'false',
 });
 const [selectedTable, setSelectedTable] = useState<Table | null>(null);
 const [tables, setTables] = useState<Table[]>([]);
 const [tablesSuccess, setTablesSuccess] = useState(false);
 const [tablesError, setTablesError] = useState(false);
 const [isLoadingTables, setIsLoadingTables] = useState(false);
 const [lastTablesUpdate, setLastTablesUpdate] = useState<Date | null>(null);
 const [showChangeTableState, setShowChangeTableState] = useState(false);
 const [showMergeTable, setShowMergeTable] = useState(false);
 const [showTablePayment, setShowTablePayment] = useState(false);
 const [showMergeTableConfirm, setShowMergeTableConfirm] = useState(false);
 const [showTransferTable, setShowTransferTable] = useState(false);
 const [showTransferTableConfirm, setShowTransferTableConfirm] =
  useState(false);
 const [transferToTable, setTrasnferToTable] = useState<Table | null>(null);
 const [mergeToTable, setMergeToTable] = useState<Table | null>(null);
 const [showCloseOrder, setShowCloseOrder] = useState(false);
 const [salonsSettings, setSalonsSettings] = useState<SalonsSettings>(() => {
  if (typeof window !== 'undefined') {
   return getSalonsSettings();
  }
  return defaultSalonsSettings;
 });
 const [ltrTablesDirection, setLtrTablesDirection] = useState(
  salonsSettings.ltrTablesDirection,
 );

 const [connection, setConnection] = useState<signalR.HubConnection | null>(
  null,
 );
 const { locale } = useBaseConfig();
 const [selectedHall, setSelectedHall] = useState<
  InitiData['salons'][number] | null
 >(() => {
  if (hallName && hallKey) {
   return {
    key: hallKey,
    value: hallName,
   };
  }
  return null;
 });

 // payment
 function handleToggleTablePayment() {
  setShowTablePayment((pre) => !pre);
 }

 const {
  data: initData = {
   salons: [],
   saleTimes: [],
   tableStateTypes: [],
   tableTypes: [],
   defaultSaleTimeID: 0,
   defaultPrintCashBox: 0,
   multiOrder: false,
   pocTabletBankID: 0,
  },
  isFetching: initDataIsFetching,
  isLoading: initDataIsLoading,
  isSuccess: initDataSuccess,
  isError: initDataIsError,
 } = useQuery({
  placeholderData: {
   salons: [],
   saleTimes: [],
   tableStateTypes: [],
   tableTypes: [],
   defaultSaleTimeID: 0,
   defaultPrintCashBox: 0,
   multiOrder: false,
   pocTabletBankID: 0,
  },
  queryKey: [getHallKey, 'list'],
  staleTime: 1000 * 60 * 60,
  async queryFn({ signal }) {
   const res = await getInitialData({ signal });
   return res.data;
  },
 });

 // change setting
 function handleChangeSalonsSettings<T extends keyof SalonsSettings>(
  key: T,
  value: SalonsSettings[T],
 ) {
  const newSetting = {
   ...salonsSettings,
   [key]: value,
  };
  setSalonsSettings(newSetting);
  saveSalonsSettings(newSetting);
 }
 //
 function changeLtrTablesDirection(value?: boolean) {
  const newState = value === undefined ? !ltrTablesDirection : value;
  handleChangeSalonsSettings('ltrTablesDirection', newState);
  setLtrTablesDirection(newState);
 }
 // tables filters
 function handleChangeTableFilters(tableFilters: TablesFilters) {
  setTableFilters(tableFilters);
 }
 // * signal r setup
 const getSalonTables = useCallback(async () => {
  if (!connection || !selectedHall || !initData?.defaultSaleTimeID) return;
  if (connection.state !== signalR.HubConnectionState.Connected) return;
  setIsLoadingTables(true);
  setTablesError(false);
  try {
   await connection.invoke(
    'GetOrderBoardUpdate',
    connection.connectionId,
    // salon id
    Number(selectedHall.key),
    // sale time id
    initData!.defaultSaleTimeID,
    new Date().toISOString(),
   );
   setTablesSuccess(true);
  } catch (error) {
   console.log('signalR get salon tables failed: ', error);
   setTablesError(true);
  } finally {
   setIsLoadingTables(false);
  }
 }, [connection, selectedHall, initData]);

 useEffect(() => {
  if (!connection) return;
  connection.on('TableRackUpdated', (newTables) => {
   setTables(newTables);
   setLastTablesUpdate(new Date());
  });
  return () => connection && connection.off('TableRackUpdated');
 }, [connection]);

 useEffect(() => {
  if (!connection) return;
  connection.on('TableRackChanged', () => {
   getSalonTables();
  });
  return () => connection && connection.off('TableRackChanged');
 }, [getSalonTables, connection]);

 useEffect(() => {
  if (!initDataSuccess) return;
  const salonSignalRConnection = new signalR.HubConnectionBuilder()
   .withUrl(
    `${
     process.env.NEXT_PUBLIC_API_URI
    }/tablerackchangenotifhub?token=${getUserLoginToken()}&programid=${routeProgram.id}&departmentid=${routeDepartment.id}&ownerid=${routeOwner.id}&systemid=${routeProgram.systemID}`,
   )
   .withAutomaticReconnect()
   .configureLogging(signalR.LogLevel.Information)
   .build();
  const startConnection = async () => {
   setConnection(null);
   try {
    await salonSignalRConnection.start();
    setConnection(salonSignalRConnection);
   } catch (err) {
    console.log('salon signalR connection failed: ', err);
   }
  };
  startConnection();
  return () => {
   salonSignalRConnection.stop();
  };
 }, [initDataSuccess, routeDepartment, routeOwner, routeProgram]);
 useEffect(() => {
  getSalonTables();
 }, [getSalonTables]);

 useEffect(() => {
  if (!connection) return;
  const controller = new AbortController();
  document.addEventListener(
   'visibilitychange',
   () => {
    if (!document.hidden) {
     if (
      lastTablesUpdate &&
      new Date().getTime() - lastTablesUpdate?.getTime() <
       salonsRefreshStaleTime
     )
      return;
     getSalonTables();
    }
   },
   {
    signal: controller.signal,
   },
  );
  return () => controller.abort();
 }, [connection, getSalonTables, lastTablesUpdate]);

 useEffect(() => {
  if (!connection) return;
  connection.onreconnected(() => {
   getSalonTables();
  });
 }, [connection, getSalonTables]);

 //
 function handleShowChangeStateTable(open?: boolean) {
  setShowChangeTableState((pre) => (open === undefined ? !pre : open));
 }
 //
 function changeShowMergeTableConfirm(open?: boolean) {
  setShowTransferTableConfirm((pre) => (open === undefined ? !pre : open));
  changeShowMergeTable(false);
 }
 async function handleMergeTableTo(newTable: Table) {
  setMergeToTable(newTable);
  setShowMergeTableConfirm(true);
 }
 const changeShowMergeTable = useCallback(
  (open?: boolean) => {
   if (!userAccessibility['restaurant']['table']['merge']) return;
   scrollToTop();
   if (open) {
    setTableFilters({
     showEmptyTables: false,
     showOccupiedTables: true,
     showOutOfServiceTables: false,
     showReservedTables: true,
    });
   } else {
    setTableFilters({
     showEmptyTables: true,
     showOccupiedTables: true,
     showOutOfServiceTables: true,
     showReservedTables: true,
    });
   }
   setMergeToTable(null);
   setShowMergeTable((pre) => (open === undefined ? !pre : open));
  },
  [scrollToTop, userAccessibility],
 );
 //
 function changeShowTransferTableConfirm(open?: boolean) {
  setShowTransferTableConfirm((pre) => (open === undefined ? !pre : open));
  changeShowTransferTable(false);
 }
 async function handleTransferTableTo(newTable: Table) {
  setTrasnferToTable(newTable);
  setShowTransferTableConfirm(true);
 }
 //
 const changeShowTransferTable = useCallback(
  (open?: boolean) => {
   if (!userAccessibility['restaurant']['table']['change']) return;
   scrollToTop();
   if (open) {
    setTableFilters({
     showEmptyTables: true,
     showOccupiedTables: false,
     showOutOfServiceTables: false,
     showReservedTables: false,
    });
   } else {
    setTableFilters({
     showEmptyTables: true,
     showOccupiedTables: true,
     showOutOfServiceTables: true,
     showReservedTables: true,
    });
   }
   setTrasnferToTable(null);
   setShowTransferTable((pre) => (open === undefined ? !pre : open));
  },
  [scrollToTop, userAccessibility],
 );
 // table report
 const tablesReport = getTablesReport(tables);
 // change selectedTable
 function changeSelectedTable(newTable: Table | null) {
  setSelectedTable(newTable);
 }
 // hall
 const handleChangeHall = useCallback(
  (newHall: InitiData['salons'][number]) => {
   changeShowMergeTable(false);
   changeShowTransferTable(false);
   setTablesSuccess(false);
   setSelectedHall(newHall);
  },
  [changeShowMergeTable, changeShowTransferTable],
 );

 const selectedHallIndex =
  initData!.salons?.findIndex((item) => item.key === selectedHall?.key) || 0;
 const hasPrevHall = !!selectedHall && selectedHallIndex !== 0;
 const hasNextHall =
  !!selectedHall && selectedHallIndex < initData!.salons.length - 1;

 function handleNextHall() {
  if (!hasNextHall) return;
  handleChangeHall(initData!.salons[selectedHallIndex + 1]);
 }
 function handlePrevHall() {
  if (!hasPrevHall) return;
  handleChangeHall(initData!.salons[selectedHallIndex - 1]);
 }
 // close order
 function onCloseOrder() {
  setShowCloseOrder(true);
 }
 const { mutate: handleConfirmCloseOrder, isPending: isPendingCloseOrder } =
  useMutation({
   mutationFn() {
    return closeOrder({ orderID: selectedTable!.orderID });
   },
   onSuccess() {
    setShowCloseOrder(false);
    getSalonTables();
   },
   onError(err: AxiosError<string>) {
    toast.error(err.message || '');
   },
  });
 // ctx

 //

 const ctx: SalonBaseConfig = {
  initData: initData!,
  salonsSettings,
  onChangeSalonsSettings: handleChangeSalonsSettings,
  hallsInfo: {
   data: initData!.salons,
   isFetching: initDataIsFetching,
   isLoading: initDataIsLoading,
   isError: initDataIsError,
   isSuccess: initDataSuccess,
   selectedHall,
   hasNext: hasNextHall,
   hasPrev: hasPrevHall,
   nextHall: handleNextHall,
   prevHall: handlePrevHall,
   changeHall: handleChangeHall,
  },
  tablesInfo: {
   data: tables,
   ltrTablesDirection,
   changeLtrTablesDirection,
   isSuccess: tablesSuccess,
   filteredData: getFilteredTables({
    tables,
    filters: tableFilters,
    showMergeTable,
    selectedTableID: selectedTable?.tableID,
   }),
   isError: tablesError,
   isLoading: isLoadingTables,
   lastTablesUpdate,
   tablesReport,
   filters: tableFilters,
   selectedTable,
   showChangeTableState,
   showTransferTable,
   selectedTransferToTable: transferToTable,
   showTransferTableConfirm,
   showMergeTableConfirm,
   selectedMergeToTable: mergeToTable,
   showMergeTable,
   onCloseOrder,
   refreshTables: getSalonTables,
   onShowChangeTableState: handleShowChangeStateTable,
   changeFilters: handleChangeTableFilters,
   changeSelectedTable,
   changeShowTransferTable,
   transferTableTo: handleTransferTableTo,
   mergeTableTo: handleMergeTableTo,
   changeShowTransferTableConfirm,
   changeShowMergeTable,
   changeShowMergeTableConfirm,
   onToggleTablePayment: handleToggleTablePayment,
  },
  access: {
   order: userAccessibility['restaurant']['order'],
   table: userAccessibility['restaurant']['table'],
  },
 };

 useEffect(() => {
  if (!initData!.salons.length) return;
  if (!selectedHall) {
   setSelectedHall(initData!.salons[0]);
  }
 }, [handleChangeHall, searchQueries, initData, selectedHall]);

 useEffect(() => {
  const newSearchParams = new URLSearchParams(location.search);
  const {
   showEmptyTables,
   showOccupiedTables,
   showOutOfServiceTables,
   showReservedTables,
  } = tableFilters;
  if (selectedHall) {
   newSearchParams.set('hallName', selectedHall.value);
   newSearchParams.set('hallKey', selectedHall.key);
  } else {
   newSearchParams.delete('hallName');
   newSearchParams.delete('hallKey');
  }
  newSearchParams.set('showEmptyTables', showEmptyTables.toString());
  newSearchParams.set('showOccupiedTables', showOccupiedTables.toString());
  newSearchParams.set(
   'showOutOfServiceTables',
   showOutOfServiceTables.toString(),
  );
  newSearchParams.set('showReservedTables', showReservedTables.toString());
  router.replace(
   `/${locale}/${routeDepartment.id}/restaurant/${routeProgram.id}/salons?${newSearchParams.toString()}`,
  );
 }, [
  selectedHall,
  locale,
  router,
  tableFilters,
  routeDepartment.id,
  routeProgram.id,
 ]);

 return (
  <salonBaseConfigContext.Provider value={ctx}>
   {connection?.state === signalR.HubConnectionState.Disconnected && (
    <div className='p-2 pt-8'>
     <div className='w-[min(100%,40rem)] mx-auto'>
      <Alert variant='destructive' className='bg-destructive/10'>
       <AlertCircleIcon />
       <AlertDescription className='font-medium text-md'>
        {dic.connectionClosed}.
       </AlertDescription>
       <div className='mt-4'>
        <Button
         size='sm'
         variant='destructive'
         onClick={() => {
          location.reload();
         }}
        >
         {dic.reloadConnection}
        </Button>
       </div>
      </Alert>
     </div>
    </div>
   )}
   {children}
   {!!selectedTable &&
    showTablePayment &&
    userAccessibility.restaurant.order.payment && (
     <TablePaymentModal
      dic={dic}
      orderId={selectedTable.orderID}
      tableID={selectedTable.tableID}
      open={showTablePayment}
      onOpenChange={setShowTablePayment}
     />
    )}
   <Dialog
    open={showCloseOrder}
    onOpenChange={(newValue) => {
     if (isPendingCloseOrder) return;
     setShowCloseOrder(newValue);
    }}
   >
    <DialogContent className='p-0 gap-0'>
     <DialogHeader className='p-4'></DialogHeader>
     <div className='p-4'>
      <div className='flex gap-1 items-center text-red-700 dark:text-red-400 font-medium'>
       <BiError className='size-12' />
       <p>{dic.closeOrder.confirmMessage}</p>
      </div>
     </div>
     <DialogFooter className='p-4'>
      <DialogClose asChild>
       <Button
        disabled={isPendingCloseOrder}
        className='sm:w-24 h-11'
        variant='outline'
       >
        {isPendingCloseOrder && <Spinner />}
        {dic.closeOrder.cancel}
       </Button>
      </DialogClose>
      <DialogClose asChild>
       <Button
        disabled={isPendingCloseOrder}
        className='sm:w-24 h-11'
        variant='destructive'
        onClick={() => handleConfirmCloseOrder()}
       >
        {isPendingCloseOrder && <Spinner />}
        {dic.closeOrder.confirm}
       </Button>
      </DialogClose>
     </DialogFooter>
    </DialogContent>
   </Dialog>
  </salonBaseConfigContext.Provider>
 );
}
