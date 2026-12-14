'use client';
import {
 useState,
 useMemo,
 useEffect,
 useEffectEvent,
 useCallback,
 useRef,
} from 'react';
import {
 Dialog,
 DialogTitle,
 DialogContent,
 DialogHeader,
 DialogFooter,
} from '@/components/ui/dialog';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { type SalonsDictionary } from '@/internalization/app/dictionaries/(tablet)/restaurant/salons/dictionary';
import { useBaseConfig } from '@/services/base-config/baseConfigContext';
import PaymentInvoice from './PaymentInvoice';
import PaymentOrderInfo from './PaymentOrderInfo';
import PaymentShop from './PaymentShop';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
 type Order,
 type OrderItem,
 getOrder,
 getOrderPaymentApi,
 getOrderApi,
 getOrderItems,
 getOrderItemsApi,
 getOtpCodesApi,
 getOrderOtpCodes,
 checkPaymentAccessApi,
 checkPaymentAccess,
} from '../../../new-order/services/newOrderApiActions';
import UnExpectedError from '@/app/[lang]/(app)/components/UnExpectedError';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { getHallKey, getTableOrders } from '../../services/salonsApiActions';
import { Button } from '@/components/ui/button';
import {
 type Operations,
 type PosResponse,
 useN950Pos,
} from '@/app/[lang]/(app)/(home)/(tablet)/hooks/useN950Pos';
import { Spinner } from '@/components/ui/spinner';
import LinearLoading from '@/app/[lang]/(app)/components/LinearLoading';
import { AlertTriangleIcon, AlertCircleIcon } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { saveAndCloseOrder } from '../../../new-order/services/orderInvoicePaymentApiActions';
import { PaymentType } from '../../../new-order/utils/PaymentTypes';
import { toast } from 'sonner';
import { AxiosError } from 'axios';
import { useSalonBaseConfigContext } from '../../services/salon-base-config/salonBaseConfigContext';
import { useUserInfoRouter } from '@/app/[lang]/(app)/login/services/userinfo-provider/UserInfoRouterContext';

export default function TablePaymentModal({
 dic,
 open,
 orderId,
 tableID,
 onOpenChange,
}: {
 dic: SalonsDictionary;
 open: boolean;
 orderId: number;
 tableID: number;
 onOpenChange: (open: boolean) => unknown;
}) {
 const queryClient = useQueryClient();
 const {
  status,
  lastOperation,
  posResponse,
  connect,
  handlePurchase,
  handlePrintInvoice,
  handleReverseTransaction,
 } = useN950Pos();
 const [activeOrderId, setActiveOrderId] = useState(orderId);
 const [isPurchasing, setIsPurchasing] = useState(false);
 const [isReversing, setIsReversing] = useState(false);
 const [transactionErrors, setTransactionErrors] = useState<
  (PosResponse & {
   operation: Operations;
   orderId: number;
   isBack: boolean;
   id: number;
  })[]
 >([]);
 const { localeInfo } = useBaseConfig();
 const [activeTab, setActiveTab] = useState('invoice');
 const [selectedTransactionErrorId, setSelectedTransactionErrorId] = useState<
  number | null
 >(null);
 const purchaseSnapshotRef = useRef<{
  order: Order;
  orderItems: OrderItem[];
  otpCodes: string[];
  amount: number;
 } | null>(null);
 const { salonsSettings, initData } = useSalonBaseConfigContext();
 const { routeOwner, routeProgram } = useUserInfoRouter();

 const {
  data: paymentAccess,
  isSuccess: paymentAccessIsSuccess,
  isError: paymentAccessIsError,
  error: paymentAccessError,
 } = useQuery({
  queryKey: [checkPaymentAccessApi],
  staleTime: 'static',
  gcTime: 0,
  async queryFn({ signal }) {
   const res = await checkPaymentAccess({ signal });
   return res.data;
  },
 });

 const {
  data: userOrder,
  isLoading: userOrderLoading,
  isError: userOrderError,
  isSuccess: userOrderSuccess,
 } = useQuery({
  enabled: paymentAccessIsSuccess,
  staleTime: 'static',
  gcTime: 0,
  queryKey: [getOrderApi, activeOrderId.toString()],
  async queryFn({ signal }) {
   const { data } = await getOrder({ signal, orderID: activeOrderId });
   return data;
  },
 });

 const { data: ordersList, isSuccess: isSuccessOrdersList } = useQuery({
  queryKey: [getHallKey, 'ordersList', tableID.toString()],
  enabled: paymentAccessIsSuccess,
  async queryFn({ signal }) {
   const res = await getTableOrders({
    tableID: tableID,
    signal,
   });
   return res.data;
  },
 });

 const {
  data: userOrderItems,
  isLoading: userOrderItemsLoading,
  isError: userOrderItemsError,
  isSuccess: userOrderItemsSuccess,
 } = useQuery({
  staleTime: 'static',
  gcTime: 0,
  enabled: !!activeOrderId && paymentAccessIsSuccess,
  queryKey: [getOrderItemsApi, activeOrderId],
  async queryFn({ signal }) {
   const { data } = await getOrderItems({ signal, orderID: activeOrderId! });
   return data;
  },
 });

 const {
  data: orderOtps,
  isLoading: orderOtpsLoading,
  isError: orderOtpsIsError,
  isSuccess: orderOtpsIsSuccess,
 } = useQuery({
  staleTime: 'static',
  gcTime: 0,
  enabled: !!activeOrderId && paymentAccessIsSuccess,
  queryKey: [getOtpCodesApi, activeOrderId?.toString()],
  async queryFn({ signal }) {
   const { data } = await getOrderOtpCodes({ signal, orderID: activeOrderId! });
   return data;
  },
 });

 const userOrderItemsTotalNetValue = useMemo(() => {
  if (!userOrderItemsSuccess) return 0;
  return userOrderItems.reduce((acc, cur) => cur.price * cur.amount + acc, 0);
 }, [userOrderItemsSuccess, userOrderItems]);

 const confirmPrintInvoice = useCallback(() => {
  if (!userOrderSuccess || !userOrderItemsSuccess) return;
  handlePrintInvoice({
   invoice: {
    num: userOrder.orderNo,
    creationTime: new Date().toLocaleTimeString('fa', {
     hour: '2-digit',
     minute: '2-digit',
     second: '2-digit',
    }),
    customerName: userOrder.customerName || '',
    phoneNumber: '',
    waiterName: userOrder.waiterPersonFullName || '',
    tableName: userOrder.tableNo?.toString() || '',
    guestQty: userOrder.persons || 0,
    sumQty: userOrderItems.length || 0,
    sumPrice: userOrderItemsTotalNetValue,
    description: '',
    taxAmount: userOrder.tax,
    discountAmount: userOrder.discount || 0,
    creditPrice: 0,
    serviceAmount: userOrder.service,
    price: userOrder.payableValue,
    roundedAmount: 0,
    restaurantName: routeOwner.name + ' - ' + routeProgram.name,
    farsiDate: new Date().toLocaleDateString('fa', {
     year: 'numeric',
     month: '2-digit',
     day: '2-digit',
    }),
    invoices: null,
    invoiceDetails: userOrderItems.map((item) => ({
     sumUnitPrice: item.netValue,
     name: item.itemName || '',
     qty: item.amount,
     toz: '',
    })),
   },
  });
 }, [
  userOrderSuccess,
  userOrderItemsSuccess,
  userOrder,
  handlePrintInvoice,
  routeOwner,
  routeProgram,
  userOrderItems,
  userOrderItemsTotalNetValue,
 ]);

 const handleConfirmReverseTransaction = useCallback(
  (errorLog: (typeof transactionErrors)[number]) => {
   setSelectedTransactionErrorId(errorLog.id);
   setIsReversing(true);
   try {
    handleReverseTransaction({ refNum: errorLog.referenceNumber });
   } catch {
    setIsReversing(false);
    setSelectedTransactionErrorId(null);
   }
  },
  [handleReverseTransaction],
 );

 const logTransactionError = (posResponse: PosResponse) => {
  if (
   transactionErrors.some(
    (item) => item.referenceNumber === posResponse.referenceNumber,
   )
  )
   return;
  setTransactionErrors((pre) => [
   ...pre,
   {
    ...posResponse,
    id: (pre[pre.length - 1]?.id ?? 0) + 1,
    orderId: activeOrderId,
    isBack: false,
    operation: 'purchase',
   },
  ]);
 };
 const amountToCharge = userOrder ? userOrder.payableValue : 0;

 const { mutate: confirmPayment, isPending: isPendingConfirmPayment } =
  useMutation({
   mutationFn({ refNo }: { refNo: string }) {
    const snapshot = purchaseSnapshotRef.current;
    if (!snapshot) {
     return Promise.reject(new Error('No purchase snapshot'));
    }
    return saveAndCloseOrder({
     order: snapshot.order,
     orderItems: snapshot.orderItems,
     sendToKitchen: false,
     printToCashBox: false,
     otpCodes: snapshot.otpCodes,
     cash: {
      bankAccountID: initData.pocTabletBankID,
      payRefNo: refNo,
      payTypeID: Number(PaymentType.creditCard),
      sValue: snapshot.amount,
     },
    });
   },
   onSuccess() {
    queryClient.invalidateQueries({
     queryKey: [getOrderApi, activeOrderId.toString()],
    });
    queryClient.invalidateQueries({
     queryKey: [getOrderPaymentApi, activeOrderId.toString()],
    });
    queryClient.invalidateQueries({
     queryKey: [getOrderItemsApi, activeOrderId],
    });
    queryClient.invalidateQueries({
     queryKey: [getHallKey, 'ordersList', tableID.toString()],
    });
    toast.success(dic.orderPayment.confirmPaymentSuccessfullyDone);
    if (salonsSettings.autoTablePaymentReceiptPrint) {
     confirmPrintInvoice();
    }
    onOpenChange(false);
   },
   onError(err: AxiosError<string>) {
    toast.error(dic.orderPayment.confirmPaymentUnSuccessfull);
    toast.error(err.response?.data || '');
    if (!!posResponse && lastOperation === 'purchase') {
     logTransactionError(posResponse);
    }
   },
  });

 function render() {
  if (paymentAccessIsError) {
   const typedError = paymentAccessError as AxiosError<string>;
   return (
    <div className='my-2'>
     <Alert className='max-w-md border-red-200 bg-red-50 text-red-900 dark:border-red-900 dark:bg-red-950 dark:text-red-50'>
      <AlertCircleIcon />
      <AlertTitle className='hidden'></AlertTitle>
      <AlertDescription>{typedError.response?.data}.</AlertDescription>
     </Alert>
    </div>
   );
  }
  if (userOrderError || userOrderItemsError || orderOtpsIsError) {
   return (
    <div className='my-2'>
     <UnExpectedError />
    </div>
   );
  }
  if (
   userOrderLoading ||
   userOrderItemsLoading ||
   !userOrderSuccess ||
   !userOrderItemsSuccess ||
   orderOtpsLoading ||
   !orderOtpsIsSuccess
  ) {
   return (
    <div className='my-2'>
     <Skeleton className='w-full h-44' />
    </div>
   );
  }
  if (effectiveActiveTab === 'invoice') {
   return (
    <PaymentInvoice
     dic={dic}
     amountToCharge={amountToCharge}
     order={userOrder}
     userOrderItemsTotalNetValue={userOrderItemsTotalNetValue}
    />
   );
  }
  if (effectiveActiveTab === 'shop') {
   return (
    <PaymentShop
     orderItems={userOrderItems}
     dic={dic}
     userOrderItemsTotalNetValue={userOrderItemsTotalNetValue}
    />
   );
  }
  if (effectiveActiveTab === 'orderInfo' && isSuccessOrdersList) {
   return (
    <PaymentOrderInfo
     dic={dic}
     ordersList={ordersList}
     activeOrderId={activeOrderId}
     setActiveOrderId={(newOrderId) => {
      if (pendAction || hasUnresolvedTransactionError) return;
      setActiveOrderId(newOrderId);
     }}
    />
   );
  }
  return null;
 }

 const handleStopReverseTransaction = useEffectEvent(() => {
  setSelectedTransactionErrorId(null);
  setIsReversing(false);
 });

 const handleSuccessReverseTransaction = useEffectEvent(() => {
  setTransactionErrors((pre) => {
   return pre.map((item) => {
    if (item.id === selectedTransactionErrorId) {
     return { ...item, isBack: true };
    }
    return item;
   });
  });
  handleStopReverseTransaction();
 });

 const activeOrderTransactionErrors = useMemo(() => {
  return transactionErrors.filter((item) => item.orderId === activeOrderId);
 }, [activeOrderId, transactionErrors]);

 const hasUnresolvedTransactionError = transactionErrors.some(
  (item) => !item.isBack,
 );

 const pendAction = isPendingConfirmPayment || isPurchasing || isReversing;

 const isOrderInfoTabAvailable = isSuccessOrdersList && ordersList.length > 1;
 const effectiveActiveTab =
  activeTab === 'orderInfo' && !isOrderInfoTabAvailable ? 'invoice' : activeTab;

 const onPurchaseResponse = useEffectEvent((posResponse: PosResponse) => {
  if (posResponse.RC === '0') {
   confirmPayment({
    refNo: posResponse.referenceNumber,
   });
   toast.success(dic.orderPayment.paymentSuccessfullyDone);
  } else {
   toast.error(dic.orderPayment.paymentUnSuccessfull);
  }
  setIsPurchasing(false);
 });

 const onReverseResponse = useEffectEvent((posResponse: PosResponse) => {
  if (posResponse.RC === '0') {
   toast.success(dic.orderPayment.reserveTransactionDone);
   handleSuccessReverseTransaction();
  } else {
   handleStopReverseTransaction();
   toast.error(dic.orderPayment.reserveTransactionError);
  }
 });

 useEffect(() => {
  if (!posResponse || lastOperation !== 'purchase') return;
  onPurchaseResponse(posResponse);
 }, [posResponse, lastOperation]);

 useEffect(() => {
  if (!posResponse || lastOperation !== 'reverseTransaction') return;
  onReverseResponse(posResponse);
 }, [posResponse, lastOperation]);

 return (
  <Dialog
   open={open}
   onOpenChange={(newValue) => {
    if (pendAction) return;
    onOpenChange(newValue);
   }}
  >
   <DialogContent
    onInteractOutside={(event) => event.preventDefault()}
    className='flex flex-col w-[min(95%,30rem)] max-h-[95svh] min-h-[450px] max-w-none! p-0 overflow-hidden gap-0'
   >
    <DialogHeader className='px-2 py-4 border-b border-border'>
     <DialogTitle>{dic.orderPayment.title}</DialogTitle>
    </DialogHeader>
    <div className='grow overflow-auto p-4 py-2 pt-0 scroll-smooth'>
     <Tabs
      value={effectiveActiveTab}
      onValueChange={(val) => {
       if (pendAction) return;
       setActiveTab(val);
      }}
      className='mx-auto sticky top-0 bg-popover pt-2 z-2'
      dir={localeInfo.contentDirection}
     >
      <TabsList className='self-center min-h-10 z-2 bg-neutral-200 dark:bg-neutral-800'>
       <TabsTrigger value='invoice' className='w-28'>
        {dic.orderPayment.invoice}
       </TabsTrigger>
       <TabsTrigger value='shop' className='w-28'>
        {dic.orderPayment.shop}
        {userOrderItemsSuccess && (
         <Badge className='p-1 size-6 rounded-full text-base font-medium'>
          {userOrderItems.length}
         </Badge>
        )}
       </TabsTrigger>
       {isSuccessOrdersList && ordersList.length > 1 && (
        <TabsTrigger value='orderInfo' className='w-28'>
         {dic.orderPayment.orders}
         <Badge className='p-1 size-6 rounded-full text-base font-medium'>
          {ordersList.length}
         </Badge>
        </TabsTrigger>
       )}
      </TabsList>
     </Tabs>
     {status !== 'connected' && (
      <div className='mt-2'>
       {status === 'connecting' && (
        <div>
         <Alert className='max-w-md border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-50'>
          <AlertTriangleIcon />
          <AlertTitle className='hidden'></AlertTitle>
          <AlertDescription>
           {dic.orderPayment.connectingToPaymentDevice} ...
          </AlertDescription>
          <div className='col-span-full mt-1'>
           <LinearLoading />
          </div>
         </Alert>
        </div>
       )}
       {(status === 'disconnected' || status === 'error') && (
        <div>
         <Alert className='max-w-md border-red-200 bg-red-50 text-red-900 dark:border-red-900 dark:bg-red-950 dark:text-red-50'>
          <AlertCircleIcon />
          <AlertTitle className='hidden'></AlertTitle>
          <AlertDescription>
           {dic.orderPayment.noDeviceDetected}.
          </AlertDescription>
          <div className='col-span-full mt-1'>
           <Button size='sm' variant='destructive' onClick={() => connect()}>
            {dic.orderPayment.searchForDeviceAgain}
           </Button>
          </div>
         </Alert>
        </div>
       )}
      </div>
     )}
     <div className='mt-2 grid gap-2'>
      {activeOrderTransactionErrors.map((item) => (
       <div key={item.id}>
        <Alert className='max-w-md border-red-200 bg-red-50 text-red-900 dark:border-red-900 dark:bg-red-950 dark:text-red-50'>
         <AlertCircleIcon />
         <AlertTitle className='hidden'></AlertTitle>
         <AlertDescription>
          {dic.orderPayment.confirmPaymentUnSuccessfull}.
         </AlertDescription>
         <div className='col-span-full'>
          <span>{dic.orderPayment.paymentRefNo}: </span>
          <span className='font-medium text-lg'>{item.referenceNumber}</span>
         </div>
         <div className='col-span-full mt-1'>
          {!item.isBack ? (
           <div className='flex gap-2 items-center flex-wrap'>
            <Button
             size='sm'
             variant='destructive'
             disabled={pendAction}
             onClick={() => handleConfirmReverseTransaction(item)}
            >
             {!!isReversing && <Spinner />}
             {dic.orderPayment.reverseTransaction}
            </Button>
            <Button
             size='sm'
             variant='destructive'
             disabled={pendAction}
             onClick={() => {
              if (pendAction) return;
              confirmPayment({
               refNo: item.referenceNumber,
              });
             }}
            >
             {isPendingConfirmPayment && <Spinner />}
             {dic.orderPayment.confirmAgain}
            </Button>
           </div>
          ) : (
           <p className='text-secondary'>
            {dic.orderPayment.reserveTransactionDone}
           </p>
          )}
         </div>
        </Alert>
       </div>
      ))}
     </div>
     <div>{render()}</div>
    </div>
    <DialogFooter className='py-2 px-4 border-t border-border'>
     <Button
      variant={'outline'}
      disabled={pendAction}
      onClick={() => {
       if (pendAction) return;
       onOpenChange(false);
      }}
     >
      {dic.orderPayment.close}
     </Button>
     <Button
      disabled={
       status !== 'connected' ||
       !userOrderSuccess ||
       !userOrder.payableValue ||
       !orderOtpsIsSuccess ||
       pendAction ||
       hasUnresolvedTransactionError
      }
      className='sm:w-36'
      onClick={() => {
       if (!userOrderSuccess || pendAction || hasUnresolvedTransactionError)
        return;
       const roundPayableValue = userOrder.payableValue;
       if (!roundPayableValue) return;
       purchaseSnapshotRef.current = {
        order: userOrder,
        orderItems: userOrderItems!,
        otpCodes: orderOtps || [],
        amount: amountToCharge,
       };
       setIsPurchasing(true);
       try {
        handlePurchase({
         paymentValue: amountToCharge.toString(),
        });
       } catch {
        setIsPurchasing(false);
        purchaseSnapshotRef.current = null;
       }
      }}
     >
      {isPendingConfirmPayment && <Spinner />}
      {dic.orderPayment.pay}
     </Button>
    </DialogFooter>
   </DialogContent>
  </Dialog>
 );
}
