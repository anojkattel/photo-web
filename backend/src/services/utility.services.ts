import { UtilityModel } from '../model/utility.model.js';
import FileService from './file.servcice.js';

function UtilityService() {
  const file = FileService<UtilityModel>('utility');

  async function GetUtilityData() {
    const data = file.readFile();
    return data;
  }
  return { GetUtilityData };
}
export type UtilityServiceType = ReturnType<typeof UtilityService>;
export default UtilityService;
