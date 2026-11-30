const { SetMetadata }=require('@nestjs/common');
const ROLES_KEY='roles';
function Roles(...roles){return SetMetadata(ROLES_KEY,roles);}
module.exports={ROLES_KEY,Roles};
