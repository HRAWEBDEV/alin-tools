import { type RackLayout } from './rackLayout';
import { rackLimitOptions } from './rackLimitOptions';

interface RackSetting {
 layout: RackLayout;
 pageLimit: number;
 sidebarIsPin: boolean;
 ltrRoomsDirection: boolean;
}

const defaultRackSetting: RackSetting = {
 layout: 'detailed',
 pageLimit: rackLimitOptions[2],
 sidebarIsPin: false,
 ltrRoomsDirection: false,
};

const rackSettingLocalKey = 'rooms-rack-setting';

function saveRackSetting(setting: RackSetting) {
 localStorage.setItem(rackSettingLocalKey, JSON.stringify(setting));
}

function getRackSetting() {
 const val = localStorage.getItem(rackSettingLocalKey);
 if (!val) return defaultRackSetting;
 return { ...defaultRackSetting, ...JSON.parse(val) };
}

export type { RackSetting };
export {
 defaultRackSetting,
 rackSettingLocalKey,
 saveRackSetting,
 getRackSetting,
};
