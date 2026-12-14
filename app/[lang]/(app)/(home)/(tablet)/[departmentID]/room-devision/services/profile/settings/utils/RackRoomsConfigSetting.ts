import { type Combo } from '../../../../utils/apiTypes';

const STORAGE_KEY = 'rackRoomsConfig';

interface RackRoomsConfig {
	building: Combo | null;
	floor: Combo | null;
}

const defaultStorageRackRoomsConfig: RackRoomsConfig = {
	building: null,
	floor: null,
};

function getStorageRackRoomsConfig(): RackRoomsConfig {
	const val = localStorage.getItem(STORAGE_KEY);
	return val ? JSON.parse(val) : defaultStorageRackRoomsConfig;
}

function setStorageRackRoomsConfig(newConfig: RackRoomsConfig) {
	localStorage.setItem(STORAGE_KEY, JSON.stringify(newConfig));
}

export type { RackRoomsConfig };
export {
	defaultStorageRackRoomsConfig,
	getStorageRackRoomsConfig,
	setStorageRackRoomsConfig,
};
