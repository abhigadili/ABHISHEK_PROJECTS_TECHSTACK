import { Partner } from './partner';

export class Connection {
  _id = '';
  name = '';
  description = '';
  password = '';
  keyFile = '';
  keyPassphrase = '';
  partner: Partner | any = null;
  url = '';
  encryptionEnabled = false;
  encryptionAlgorithm = '';
  encryptionKey = '';
  encryptPassPhrase = '';
  compressionEnabled = false;
  compressionAlgorithm = '';
  org = '';
  compressionLevel = '';
  authenticationType = 'Password';
  connectionType = '';
  userName = '';
  accessKeyId = '';
  secretAccessKey = '';
  region = '';
  tested = false;
  lastTestedAt: Date | null = null;
}
