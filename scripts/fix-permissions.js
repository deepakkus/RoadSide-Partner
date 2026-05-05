const fs = require('fs');
const path = require('path');

// List of permissions you want to patch
const permissions = ['Notifications', 'Camera', 'LocationWhenInUse', 'LocationAlways'];

permissions.forEach((perm) => {
  const permissionDir = path.join(
    __dirname,
    `../node_modules/react-native-permissions/ios/${perm}`
  );
  const podspecFile = path.join(permissionDir, `Permission-${perm}.podspec`);
  const headerFile = path.join(permissionDir, `Permission-${perm}.h`);

  // Ensure the directory exists
  fs.mkdirSync(permissionDir, { recursive: true });

  // Create dummy header if missing (so CocoaPods finds source_files)
  if (!fs.existsSync(headerFile)) {
    fs.writeFileSync(
      headerFile,
      `#import <Foundation/Foundation.h>\n@interface Permission_${perm} : NSObject\n@end\n`
    );
  }

  // Always overwrite podspec (ensures consistency)
  const podspecContent = `
Pod::Spec.new do |s|
  s.name             = 'Permission-${perm}'
  s.version          = '1.0.0'
  s.summary          = '${perm} permission'
  s.description      = 'Permission handler for ${perm}'
  s.homepage         = 'https://github.com/zoontek/react-native-permissions'
  s.license          = { :type => 'MIT' }
  s.author           = { 'zoontek' => 'zoontek@gmail.com' }
  s.platform         = :ios, '10.0'
  s.source           = { :git => 'https://github.com/zoontek/react-native-permissions.git', :tag => 'v5.4.0' }
  s.source_files     = '*.{h,m}'
  s.requires_arc     = true
  s.framework        = 'Foundation'
end
`;

  fs.writeFileSync(podspecFile, podspecContent);

  console.log(`✅ Fixed react-native-permissions ${perm} podspec.`);
});
