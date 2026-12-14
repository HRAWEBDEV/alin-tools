import { axios } from '@/app/[lang]/(app)/utils/defaultAxios';
import type { Combo, PagedData } from '../../../utils/apiTypes';

const newOrderKey = 'restaurant-new-order';
const personKey = 'person';

type SystemPricing = {
 serviceRate: number;
 discountRate: number;
} | null;

interface Waiter {
 personID: number;
 personName: string;
}

interface Contract {
 id: number;
 name: string;
}

interface Employee {
 id: number;
 code: number;
 personFirstName: string;
 personLastName: string;
}

interface CustomerContract {
 id: number;
 contractNo: number;
 customerName: string;
}

type Person = {
 hasSubscriber: boolean;
 personData: {
  id: number;
  name: string;
  lastName: string;
  mobileNo: string;
  address: string;
 } | null;
};

type SavePersonPackage = {
 personID: number;
 personName: string;
 personLastName: string;
 personPhoneNumber: string;
 modifySubscriber: boolean;
 personAddress: string | null;
};

interface InitialData {
 orderId: number;
 bonNo: number;
 dailyNo: number;
 orderNo: number;
 orderStateID: number;
 orderCashPrePayment: number;
 defaultSaleTimeID: number;
 defaultSaleTypeID: number;
 itemGroups: ItemGroup[];
 saleTimes: Combo[];
 saleTypes: Combo[];
 salons: Combo[];
 tables: Combo[];
 waiters: Combo[];
 sendToKitchen: boolean;
 printToCashbox: boolean;
 forceSendToKitchen: boolean;
 changeTable: boolean;
}

type OrderServiceRates = {
 serviceRate: number;
 discountRate: number;
} | null;

type ItemGroup = Combo;

type GetItemProgramsProps = {
 itemGroupID: string;
 contractMenuID?: string;
 orderDateTime: string;
 saleTypeID: string;
 registerID?: string;
 customerID?: string;
 hasService: boolean;
};

interface ItemProgram {
 id: number;
 itemID: number;
 itemCode: number;
 taxRate: number;
 serviceRate: number;
 price: number;
 itemName: string | null;
 isContract?: boolean;
 imageURL?: string | null;
 noDiscount: boolean;
}

interface Order {
 id: number;
 registerID: number | null;
 orderTypeID: number;
 saleTypeID: number;
 saleTimeID: number | null;
 customerID: number | null;
 customerName: string | null;
 customerCode: string | null;
 contractMenuID: number | null;
 contractMenuName: string | null;
 subscriberPersonID: number | null;
 employeePersonID: number | null;
 orderDateTimeOffset: string;
 dateTimeDateTimeOffset: string;
 orderNo: number;
 dailyNo: number;
 orderStateID: number;
 name: string | null;
 discountRate: number | null;
 fixedDiscount: boolean;
 tableID: number | null;
 tableNo: number | null;
 bonNo: number | null;
 seatID: number | null;
 persons: number | null;
 waiterPersonID: number | null;
 waiterPersonFullName: string | null;
 sValue: number;
 discount: number;
 service: number;
 tax: number;
 roundingValue: number;
 delivaryValue: number;
 tipValue: number;
 payableValue: number;
 payment: number;
 arzID: number;
 saleTypeName: string | null;
 saleTimeName: string | null;
 roomLabel: string | null;
 subscriberCode: number | null;
 subscriberPersonFullName: string | null;
 deliveryByAgent: boolean;
 occupied: boolean;
 personID: number | null;
 contractID: number | null;
 contractNo: number | null;
 comment: string | null;
 otpCode: string | null;
 employeeID: number | null;
 employeeCode: number | null;
 employeeName: string | null;
}

interface OrderItem {
 id: number;
 itemID: number;
 itemCode: number;
 itemName: string | null;
 orderID: number;
 price: number;
 amount: number;
 sValue: number;
 discount: number;
 service: number;
 tax: number;
 netValue: number;
 discountRate: number;
 serviceRate: number;
 taxRate: number;
 tagID: number | null;
 tagComment: string | null;
 noDiscount: boolean;
 comment: string | null;
}

type SaveOrderPackage = {
 order: Omit<
  Order,
  | 'saleTypeName'
  | 'saleTimeName'
  | 'waiterPersonFullName'
  | 'customerName'
  | 'roomLabel'
  | 'subscriberCode'
  | 'subscriberPersonFullName'
  | 'tableNo'
  | 'contractNo'
  | 'contractMenuName'
  | 'customerCode'
 >;
 orderItems: OrderItem[];
 otpCodes: string[];
};

interface Subscriber {
 personID: number;
 disabled: boolean;
 code: number;
 name: string;
 address: string | null;
 email: string | null;
 fatherName: string | null;
 genderID: number | null;
 mobileNo: string | null;
 nationalCode: string | null;
}

interface Customer {
 id: number;
 name: string;
 code: string;
}

interface Room {
 id: number;
 registerID: number;
 roomLabel: string;
 guestFullName: string;
 groupSide: boolean;
 customerName: string;
 customerID: number;
}

interface Tag {
 id: number;
 comment: string;
}

const getInitDataApi = '/Restaurant/SaleInvoice/GetInitDatas';
function getInitData({ signal }: { signal: AbortSignal }) {
 return axios.get<InitialData>(getInitDataApi, {
  signal,
 });
}

const getItemProgramsApi = '/Restaurant/SaleInvoice/GetAllItemPrograms';
function getItemPrograms({
 signal,
 itemGroupID,
 contractMenuID,
 saleTypeID,
 orderDateTime,
 registerID,
 hasService,
 customerID,
}: GetItemProgramsProps & {
 signal: AbortSignal;
}) {
 const searchParams = new URLSearchParams([
  ['itemGroupID', itemGroupID.toString()],
  ['orderDateTime', orderDateTime],
  ['saleTypeID', saleTypeID.toString()],
  ['service', String(hasService)],
 ]);
 if (contractMenuID) {
  searchParams.set('contractMenuID', contractMenuID.toString());
 }
 if (registerID) {
  searchParams.set('registerID', registerID.toString());
 }
 if (customerID) {
  searchParams.set('customerID', customerID.toString());
 }
 return axios.get<ItemProgram[]>(
  `${getItemProgramsApi}?${searchParams.toString()}`,
  { signal },
 );
}
const getFreeTablesApi = '/Restaurant/tablet/GetAllocatableTables';
// get Free tables
function getFreeTables({
 salonID,
 saleTimeID,
 orderDate,
 signal,
}: {
 salonID?: string;
 saleTimeID: string;
 orderDate: string;
 signal: AbortSignal;
}) {
 const searchPamras = new URLSearchParams([
  ['saleTimeID', saleTimeID],
  ['date', orderDate],
 ]);
 if (salonID) {
  searchPamras.set('salonID', salonID);
 }
 return axios.get<Combo[]>(`${getFreeTablesApi}?${searchPamras.toString()}`, {
  signal,
 });
}
// order
const getOrderApi = '/Restaurant/SaleInvoice/GetOrder';
function getOrder({
 signal,
 orderID,
}: {
 signal: AbortSignal;
 orderID: number;
}) {
 return axios.get<Order>(`${getOrderApi}?orderID=${orderID}`, {
  signal,
 });
}

const getOrderItemsApi = '/Restaurant/SaleInvoice/GetOrderItems';
function getOrderItems({
 signal,
 orderID,
}: {
 signal: AbortSignal;
 orderID: number;
}) {
 return axios.get<OrderItem[]>(`${getOrderItemsApi}?orderID=${orderID}`, {
  signal,
 });
}

function saveOrder({
 orderPackage,
 sendToKitchen,
 printToCashBox,
}: {
 sendToKitchen: boolean;
 printToCashBox: boolean;
 orderPackage: SaveOrderPackage;
}) {
 const searchParams = new URLSearchParams([
  ['sendToKitchen', String(sendToKitchen)],
  ['printToCashBox', String(printToCashBox)],
 ]);

 if (orderPackage.order.id) {
  return axios.put<{
   orderID: number;
   message: string;
  }>(`/Restaurant/tablet/UpdateOrder?${searchParams.toString()}`, orderPackage);
 }
 return axios.post<{
  orderID: number;
  message: string;
 }>(`/Restaurant/tablet/SaveOrder?${searchParams.toString()}`, orderPackage);
}

const getOrderServiceRatesApi =
 '/Restaurant/SaleInvoice/GetServiceDiscountRates';
// service rates
function getOrderServiceRates({
 orderID,
 saleTypeID,
 registerID,
 signal,
 customerID,
}: {
 orderID: number;
 saleTypeID: number;
 registerID?: number;
 customerID?: number;
 signal?: AbortSignal;
}) {
 const searchParams = new URLSearchParams([
  ['orderID', orderID.toString()],
  ['saleTypeID', saleTypeID.toString()],
 ]);
 if (registerID) {
  searchParams.set('registerID', registerID.toString());
 }
 if (customerID) {
  searchParams.set('customerID', customerID.toString());
 }
 return axios.get<SystemPricing>(
  `${getOrderServiceRatesApi}?${searchParams.toString()}`,
  {
   signal,
  },
 );
}

function closeOrder({ orderID }: { orderID: number }) {
 return axios.post(`/Restaurant/SaleInvoice/CloseOrder?orderID=${orderID}`);
}

const getOrderPaymentApi = '/Restaurant/SaleInvoice/GetOrderCashPrePayment';
// order payment
function getOrderPayment({
 orderID,
 signal,
}: {
 orderID: number;
 signal: AbortSignal;
}) {
 return axios.get<number>(`${getOrderPaymentApi}?orderID=${orderID}`, {
  signal,
 });
}

// subscribers
function getSubscribers({
 signal,
 offset,
 limit,
 programID,
 searchPhrase,
}: {
 signal: AbortSignal;
 offset: number;
 limit: number;
 programID?: number;
 searchPhrase?: string;
}) {
 const searchParams = new URLSearchParams([
  ['limit', limit.toString()],
  ['offset', offset.toString()],
 ]);
 if (searchPhrase) {
  searchParams.set('searchParams', searchPhrase);
 }
 if (programID) {
  searchParams.set('programID', programID.toString());
 }
 return axios.get<PagedData<Subscriber[]>>(
  `/Restaurant/Subscriber/GetPagedSubscribers?${searchParams.toString()}`,
  {
   signal,
  },
 );
}

// customers
function getCustomers({
 signal,
 offset,
 limit,
 searchPhrase,
 registerID,
}: {
 signal: AbortSignal;
 offset: number;
 limit: number;
 registerID?: string;
 searchPhrase?: string;
}) {
 const searchParams = new URLSearchParams([
  ['limit', limit.toString()],
  ['offset', offset.toString()],
 ]);
 if (searchPhrase) {
  searchParams.set('searchText', searchPhrase);
 }
 if (registerID) {
  searchParams.set('registerID', registerID.toString());
 }
 return axios.get<PagedData<Customer[]>>(
  `/Restaurant/SaleInvoice/GetPagedCustomers?${searchParams.toString()}`,
  {
   signal,
  },
 );
}

// contracts
function getContracts({
 signal,
 offset,
 limit,
}: {
 signal: AbortSignal;
 offset: number;
 limit: number;
}) {
 const searchParams = new URLSearchParams([
  ['limit', limit.toString()],
  ['offset', offset.toString()],
 ]);
 return axios.get<PagedData<Contract[]>>(
  `/Restaurant/SaleInvoice/GetPagedContractMenus?${searchParams.toString()}`,
  {
   signal,
  },
 );
}
// rooms
function getRooms({
 signal,
 offset,
 limit,
 searchText,
 showAllGuests,
}: {
 signal: AbortSignal;
 offset: number;
 limit: number;
 searchText?: string;
 showAllGuests: boolean;
}) {
 const searchParams = new URLSearchParams([
  ['limit', limit.toString()],
  ['offset', offset.toString()],
  ['showAllGuests', String(showAllGuests)],
 ]);
 if (searchText) {
  searchParams.set('searchText', searchText);
 }
 return axios.get<PagedData<Room[]>>(
  `/Restaurant/SaleInvoice/GetRegisterGuests?${searchParams.toString()}`,
  {
   signal,
  },
 );
}

// get tags
function getTags({
 signal,
 offset,
 limit,
 programID,
}: {
 signal: AbortSignal;
 offset: number;
 limit: number;
 programID?: number;
}) {
 const searchParams = new URLSearchParams([
  ['limit', limit.toString()],
  ['offset', offset.toString()],
 ]);
 if (programID) {
  searchParams.set('programID', programID.toString());
 }
 return axios.get<PagedData<Tag[]>>(
  `/Restaurant/SaleInvoice/GetPagedTags?${searchParams.toString()}`,
  {
   signal,
  },
 );
}

function getWaiters({
 signal,
 offset,
 limit,
}: {
 signal: AbortSignal;
 limit: number;
 offset: number;
}) {
 const searchParams = new URLSearchParams([
  ['limit', limit.toString()],
  ['offset', offset.toString()],
 ]);

 return axios.get<PagedData<Waiter[]>>(
  `/Restaurant/SaleInvoice/GetPagedWaiters?${searchParams.toString()}`,
  {
   signal,
  },
 );
}

const getPersonApi = '/Public/Person/ReadPersonByKey';
function getPerson({
 signal,
 personID,
}: {
 signal?: AbortSignal;
 personID: number;
}) {
 const searchParams = new URLSearchParams([['personID', personID.toString()]]);
 return axios.get<Person['personData']>(
  `${getPersonApi}?${searchParams.toString()}`,
  {
   signal,
  },
 );
}

function getPersonByNumber({
 signal,
 phoneNumber,
}: {
 signal?: AbortSignal;
 phoneNumber: string;
}) {
 const searchParams = new URLSearchParams([
  ['phoneNumber', phoneNumber.toString()],
 ]);
 return axios.get<Person>(
  `/Restaurant/Tablet/ReadPersonByNumber?${searchParams.toString()}`,
  {
   signal,
  },
 );
}

function savePerson(newPerson: SavePersonPackage) {
 return axios.post<number>(
  '/Restaurant/Tablet/SavePersonSubscriber',
  newPerson,
 );
}

function getCustomerContract({
 signal,
 limit,
 offset,
 contractNo,
 customerName,
}: {
 signal: AbortSignal;
 limit: number;
 offset: number;
 contractNo?: string;
 customerName?: string;
}) {
 const searchParams = new URLSearchParams([
  ['limit', limit.toString()],
  ['offset', offset.toString()],
 ]);
 if (contractNo) {
  searchParams.set('contractNo', contractNo);
 }
 if (customerName) {
  searchParams.set('customerName', customerName);
 }
 return axios.get<PagedData<CustomerContract[]>>(
  `/Restaurant/Tablet/GetAssinableContracts?${searchParams.toString()}`,
  { signal },
 );
}

const getEmployeeCustomerApi = '/Restaurant/Tablet/GetEmployeeCustomer';
function getEmployeeCustomer({ signal }: { signal: AbortSignal }) {
 return axios.get<Customer>(getEmployeeCustomerApi, {
  signal,
 });
}

function getPagedEmployee({
 signal,
 limit,
 offset,
 employeeName,
}: {
 signal: AbortSignal;
 limit: number;
 offset: number;
 employeeName?: string;
}) {
 return axios.post<PagedData<Employee[]>>(
  '/Restaurant/Tablet/GetPagedEmployees',
  {
   active: true,
   limit,
   offset,
   employeeName,
  },
  { signal },
 );
}

export type {
 InitialData,
 Subscriber,
 Customer,
 ItemGroup,
 ItemProgram,
 OrderItem,
 CustomerContract,
 Order,
 OrderServiceRates,
 SaveOrderPackage,
 Room,
 Tag,
 SystemPricing,
 Person,
};

const getOtpCodesApi = '/Restaurant/SaleInvoice/GetOTPCodes';
function getOrderOtpCodes({
 signal,
 orderID,
}: {
 signal: AbortSignal;
 orderID: number;
}) {
 const searchParams = new URLSearchParams([['orderID', orderID.toString()]]);
 return axios.get<string[]>(`${getOtpCodesApi}?${searchParams.toString()}`, {
  signal,
 });
}

function printNewOrderInvoice(orderId: number) {
 return axios.get<Blob>(
  `/Restaurant/SaleInvoice/GenerateOrderReport?OrderID=${orderId}`,
  {
   responseType: 'blob',
  },
 );
}

function printNewOrderCash(orderId: number) {
 return axios.post<Blob>(
  `/Restaurant/SaleInvoice/ManualSendPrint?OrderID=${orderId}&PrinterName=`,
  undefined,
  {
   responseType: 'blob',
  },
 );
}

const checkPaymentAccessApi = '/Restaurant/CloseOrder/PaymentRequirmentChecker';
function checkPaymentAccess({ signal }: { signal: AbortSignal }) {
 return axios.get(checkPaymentAccessApi, {
  signal,
 });
}

export type { GetItemProgramsProps };

export {
 newOrderKey,
 personKey,
 getInitDataApi,
 getItemProgramsApi,
 getOrderApi,
 getOtpCodesApi,
 getOrderItemsApi,
 getEmployeeCustomerApi,
 getPersonApi,
 getFreeTablesApi,
 getOrderPaymentApi,
 getOrderServiceRatesApi,
 getFreeTables,
 getInitData,
 getItemPrograms,
 getOrderItems,
 getOrder,
 saveOrder,
 getOrderServiceRates,
 closeOrder,
 getOrderPayment,
 getSubscribers,
 getCustomers,
 getRooms,
 getTags,
 getWaiters,
 getContracts,
 getPerson,
 getPersonByNumber,
 getCustomerContract,
 savePerson,
 getEmployeeCustomer,
 getPagedEmployee,
 getOrderOtpCodes,
 printNewOrderInvoice,
 printNewOrderCash,
 checkPaymentAccessApi,
 checkPaymentAccess,
};
