~ $ nmcli device status
DEVICE           TYPE      STATE         CONNECTION      
wlp9s0           wifi      connected     RishiNishanth   
br-1b552d46a485  bridge    connected     br-1b552d46a485 
br-0464d0d7063f  bridge    connected     br-0464d0d7063f 
br-1ecc66465b17  bridge    connected     br-1ecc66465b17 
br-4cc539cc606a  bridge    connected     br-4cc539cc606a 
br-4e6cecd4ea69  bridge    connected     br-4e6cecd4ea69 
br-64b5c1af2257  bridge    connected     br-64b5c1af2257 
br-7c829616a3f6  bridge    connected     br-7c829616a3f6 
br-9a3862925a83  bridge    connected     br-9a3862925a83 
br-b8ee4d3bb480  bridge    connected     br-b8ee4d3bb480 
br-bee85c5e064f  bridge    connected     br-bee85c5e064f 
br-c2d78f2f60d5  bridge    connected     br-c2d78f2f60d5 
br-e3200ab97d6d  bridge    connected     br-e3200ab97d6d 
br-e393c7eb3405  bridge    connected     br-e393c7eb3405 
br-ea1af3a30130  bridge    connected     br-ea1af3a30130 
br-ed1c72eec819  bridge    connected     br-ed1c72eec819 
br-fe3927a15f28  bridge    connected     br-fe3927a15f28 
docker0          bridge    connected     docker0         
p2p-dev-wlp9s0   wifi-p2p  disconnected  --              
veth8a2058a      ethernet  unmanaged     --              
vethc5a04f3      ethernet  unmanaged     --              
lo               loopback  unmanaged     --              
~ $ ip addr show wlp9s0
2: wlp9s0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc noqueue state UP group default qlen 1000
    link/ether f4:26:79:82:55:69 brd ff:ff:ff:ff:ff:ff
    inet 192.168.0.179/24 brd 192.168.0.255 scope global dynamic noprefixroute wlp9s0
       valid_lft 86358sec preferred_lft 86358sec
    inet6 fd01::5797:68e2:879:69a8/64 scope global temporary dynamic 
       valid_lft 298sec preferred_lft 298sec
    inet6 fd01::605d:b5fd:dccb:cf79/64 scope global dynamic mngtmpaddr noprefixroute 
       valid_lft 298sec preferred_lft 298sec
    inet6 fe80::280b:e0e7:8a50:26e5/64 scope link noprefixroute 
       valid_lft forever preferred_lft forever
~ $ ping -c 4 192.168.0.1
PING 192.168.0.1 (192.168.0.1) 56(84) bytes of data.
64 bytes from 192.168.0.1: icmp_seq=1 ttl=64 time=0.043 ms
64 bytes from 192.168.0.1: icmp_seq=2 ttl=64 time=0.045 ms
64 bytes from 192.168.0.1: icmp_seq=3 ttl=64 time=0.050 ms
64 bytes from 192.168.0.1: icmp_seq=4 ttl=64 time=0.057 ms

--- 192.168.0.1 ping statistics ---
4 packets transmitted, 4 received, 0% packet loss, time 3059ms
rtt min/avg/max/mdev = 0.043/0.048/0.057/0.005 ms
~ $ ping -c 4 8.8.8.8
PING 8.8.8.8 (8.8.8.8) 56(84) bytes of data.
64 bytes from 8.8.8.8: icmp_seq=1 ttl=118 time=152 ms
64 bytes from 8.8.8.8: icmp_seq=2 ttl=118 time=578 ms
64 bytes from 8.8.8.8: icmp_seq=3 ttl=118 time=136 ms
64 bytes from 8.8.8.8: icmp_seq=4 ttl=118 time=20.6 ms

--- 8.8.8.8 ping statistics ---
4 packets transmitted, 4 received, 0% packet loss, time 3001ms
rtt min/avg/max/mdev = 20.575/221.888/578.496/212.059 ms
~ $ ping -c 4 google.com
ping: google.com: Temporary failure in name resolution
~ $ sudo journalctl -u NetworkManager -n 100 --no-pager
[sudo] password for agadili: 
-- Logs begin at Mon 2026-01-12 11:11:10 IST, end at Sun 2026-12-06 22:25:39 IST. --
Dec 06 22:22:37 agadili NetworkManager[1221]: <info>  [1796575957.4864] dhcp4 (wlp9s0): option requested_broadcast_address => '1'
Dec 06 22:22:37 agadili NetworkManager[1221]: <info>  [1796575957.4864] dhcp4 (wlp9s0): option requested_domain_name => '1'
Dec 06 22:22:37 agadili NetworkManager[1221]: <info>  [1796575957.4864] dhcp4 (wlp9s0): option requested_domain_name_servers => '1'
Dec 06 22:22:37 agadili NetworkManager[1221]: <info>  [1796575957.4865] dhcp4 (wlp9s0): option requested_domain_search => '1'
Dec 06 22:22:37 agadili NetworkManager[1221]: <info>  [1796575957.4865] dhcp4 (wlp9s0): option requested_host_name  => '1'
Dec 06 22:22:37 agadili NetworkManager[1221]: <info>  [1796575957.4865] dhcp4 (wlp9s0): option requested_interface_mtu => '1'
Dec 06 22:22:37 agadili NetworkManager[1221]: <info>  [1796575957.4865] dhcp4 (wlp9s0): option requested_ms_classless_static_routes => '1'
Dec 06 22:22:37 agadili NetworkManager[1221]: <info>  [1796575957.4865] dhcp4 (wlp9s0): option requested_nis_domain => '1'
Dec 06 22:22:37 agadili NetworkManager[1221]: <info>  [1796575957.4865] dhcp4 (wlp9s0): option requested_nis_servers => '1'
Dec 06 22:22:37 agadili NetworkManager[1221]: <info>  [1796575957.4865] dhcp4 (wlp9s0): option requested_ntp_servers => '1'
Dec 06 22:22:37 agadili NetworkManager[1221]: <info>  [1796575957.4866] dhcp4 (wlp9s0): option requested_rfc3442_classless_static_routes => '1'
Dec 06 22:22:37 agadili NetworkManager[1221]: <info>  [1796575957.4866] dhcp4 (wlp9s0): option requested_root_path  => '1'
Dec 06 22:22:37 agadili NetworkManager[1221]: <info>  [1796575957.4866] dhcp4 (wlp9s0): option requested_routers    => '1'
Dec 06 22:22:37 agadili NetworkManager[1221]: <info>  [1796575957.4866] dhcp4 (wlp9s0): option requested_static_routes => '1'
Dec 06 22:22:37 agadili NetworkManager[1221]: <info>  [1796575957.4866] dhcp4 (wlp9s0): option requested_subnet_mask => '1'
Dec 06 22:22:37 agadili NetworkManager[1221]: <info>  [1796575957.4867] dhcp4 (wlp9s0): option requested_time_offset => '1'
Dec 06 22:22:37 agadili NetworkManager[1221]: <info>  [1796575957.4867] dhcp4 (wlp9s0): option requested_wpad       => '1'
Dec 06 22:22:37 agadili NetworkManager[1221]: <info>  [1796575957.4867] dhcp4 (wlp9s0): option routers              => '172.31.82.221'
Dec 06 22:22:37 agadili NetworkManager[1221]: <info>  [1796575957.4867] dhcp4 (wlp9s0): option subnet_mask          => '255.255.255.0'
Dec 06 22:22:37 agadili NetworkManager[1221]: <info>  [1796575957.4867] dhcp4 (wlp9s0): state changed unknown -> bound
Dec 06 22:22:37 agadili NetworkManager[1221]: <info>  [1796575957.4911] device (wlp9s0): state change: ip-config -> ip-check (reason 'none', sys-iface-state: 'managed')
Dec 06 22:22:37 agadili NetworkManager[1221]: <info>  [1796575957.4971] device (wlp9s0): state change: ip-check -> secondaries (reason 'none', sys-iface-state: 'managed')
Dec 06 22:22:37 agadili NetworkManager[1221]: <info>  [1796575957.4975] device (wlp9s0): state change: secondaries -> activated (reason 'none', sys-iface-state: 'managed')
Dec 06 22:22:37 agadili NetworkManager[1221]: <info>  [1796575957.4987] manager: NetworkManager state is now CONNECTED_LOCAL
Dec 06 22:22:37 agadili NetworkManager[1221]: <info>  [1796575957.5040] manager: NetworkManager state is now CONNECTED_SITE
Dec 06 22:22:37 agadili NetworkManager[1221]: <info>  [1796575957.5043] policy: set 'Abhishek's M35' (wlp9s0) as default for IPv4 routing and DNS
Dec 06 22:22:37 agadili NetworkManager[1221]: <info>  [1796575957.5107] device (wlp9s0): Activation: successful, device activated.
Dec 06 22:22:38 agadili NetworkManager[1221]: <info>  [1796575958.0021] manager: NetworkManager state is now CONNECTED_GLOBAL
Dec 06 22:22:39 agadili NetworkManager[1221]: <info>  [1796575959.0091] policy: set 'Abhishek's M35' (wlp9s0) as default for IPv6 routing and DNS
Dec 06 22:23:30 agadili NetworkManager[1221]: <info>  [1796576010.9377] device (wlp9s0): disconnecting for new activation request.
Dec 06 22:23:30 agadili NetworkManager[1221]: <info>  [1796576010.9377] device (wlp9s0): state change: activated -> deactivating (reason 'new-activation', sys-iface-state: 'managed')
Dec 06 22:23:30 agadili NetworkManager[1221]: <info>  [1796576010.9398] audit: op="connection-activate" uuid="71a56094-a625-4434-a338-54c6115d4cfb" name="RishiNishanth" pid=2061 uid=1000 result="success"
Dec 06 22:23:31 agadili NetworkManager[1221]: <warn>  [1796576011.1318] sup-iface[0x560eb8342120,wlp9s0]: connection disconnected (reason -3)
Dec 06 22:23:31 agadili NetworkManager[1221]: <info>  [1796576011.1320] device (wlp9s0): supplicant interface state: completed -> disconnected
Dec 06 22:23:31 agadili NetworkManager[1221]: <info>  [1796576011.1321] device (p2p-dev-wlp9s0): supplicant management interface state: completed -> disconnected
Dec 06 22:23:31 agadili NetworkManager[1221]: <info>  [1796576011.1323] device (wlp9s0): state change: deactivating -> disconnected (reason 'new-activation', sys-iface-state: 'managed')
Dec 06 22:23:31 agadili NetworkManager[1221]: <info>  [1796576011.1511] dhcp4 (wlp9s0): canceled DHCP transaction
Dec 06 22:23:31 agadili NetworkManager[1221]: <info>  [1796576011.1511] dhcp4 (wlp9s0): state changed bound -> done
Dec 06 22:23:31 agadili NetworkManager[1221]: <info>  [1796576011.1631] device (wlp9s0): Activation: starting connection 'RishiNishanth' (71a56094-a625-4434-a338-54c6115d4cfb)
Dec 06 22:23:31 agadili NetworkManager[1221]: <info>  [1796576011.1658] device (wlp9s0): state change: disconnected -> prepare (reason 'none', sys-iface-state: 'managed')
Dec 06 22:23:31 agadili NetworkManager[1221]: <info>  [1796576011.1662] manager: NetworkManager state is now CONNECTING
Dec 06 22:23:31 agadili NetworkManager[1221]: <info>  [1796576011.1668] device (wlp9s0): state change: prepare -> config (reason 'none', sys-iface-state: 'managed')
Dec 06 22:23:31 agadili NetworkManager[1221]: <info>  [1796576011.1674] device (wlp9s0): Activation: (wifi) access point 'RishiNishanth' has security, but secrets are required.
Dec 06 22:23:31 agadili NetworkManager[1221]: <info>  [1796576011.1674] device (wlp9s0): state change: config -> need-auth (reason 'none', sys-iface-state: 'managed')
Dec 06 22:23:31 agadili NetworkManager[1221]: <info>  [1796576011.1728] device (wlp9s0): state change: need-auth -> prepare (reason 'none', sys-iface-state: 'managed')
Dec 06 22:23:31 agadili NetworkManager[1221]: <info>  [1796576011.1734] device (wlp9s0): state change: prepare -> config (reason 'none', sys-iface-state: 'managed')
Dec 06 22:23:31 agadili NetworkManager[1221]: <info>  [1796576011.1738] device (wlp9s0): Activation: (wifi) connection 'RishiNishanth' has security, and secrets exist.  No new secrets needed.
Dec 06 22:23:31 agadili NetworkManager[1221]: <info>  [1796576011.1762] Config: added 'ssid' value 'RishiNishanth'
Dec 06 22:23:31 agadili NetworkManager[1221]: <info>  [1796576011.1763] Config: added 'scan_ssid' value '1'
Dec 06 22:23:31 agadili NetworkManager[1221]: <info>  [1796576011.1763] Config: added 'bgscan' value 'simple:30:-70:86400'
Dec 06 22:23:31 agadili NetworkManager[1221]: <info>  [1796576011.1763] Config: added 'key_mgmt' value 'WPA-PSK WPA-PSK-SHA256 FT-PSK'
Dec 06 22:23:31 agadili NetworkManager[1221]: <info>  [1796576011.1764] Config: added 'auth_alg' value 'OPEN'
Dec 06 22:23:31 agadili NetworkManager[1221]: <info>  [1796576011.1764] Config: added 'psk' value '<hidden>'
Dec 06 22:23:31 agadili NetworkManager[1221]: <info>  [1796576011.2615] device (wlp9s0): supplicant interface state: disconnected -> authenticating
Dec 06 22:23:31 agadili NetworkManager[1221]: <info>  [1796576011.2615] device (p2p-dev-wlp9s0): supplicant management interface state: disconnected -> authenticating
Dec 06 22:23:31 agadili NetworkManager[1221]: <info>  [1796576011.3539] device (wlp9s0): supplicant interface state: authenticating -> associating
Dec 06 22:23:31 agadili NetworkManager[1221]: <info>  [1796576011.3540] device (p2p-dev-wlp9s0): supplicant management interface state: authenticating -> associating
Dec 06 22:23:31 agadili NetworkManager[1221]: <info>  [1796576011.4229] device (wlp9s0): supplicant interface state: associating -> 4-way handshake
Dec 06 22:23:31 agadili NetworkManager[1221]: <info>  [1796576011.4229] device (p2p-dev-wlp9s0): supplicant management interface state: associating -> 4-way handshake
Dec 06 22:23:31 agadili NetworkManager[1221]: <info>  [1796576011.5140] device (wlp9s0): supplicant interface state: 4-way handshake -> completed
Dec 06 22:23:31 agadili NetworkManager[1221]: <info>  [1796576011.5141] device (wlp9s0): Activation: (wifi) Stage 2 of 5 (Device Configure) successful. Connected to wireless network "RishiNishanth"
Dec 06 22:23:31 agadili NetworkManager[1221]: <info>  [1796576011.5141] device (p2p-dev-wlp9s0): supplicant management interface state: 4-way handshake -> completed
Dec 06 22:23:31 agadili NetworkManager[1221]: <info>  [1796576011.5143] device (wlp9s0): state change: config -> ip-config (reason 'none', sys-iface-state: 'managed')
Dec 06 22:23:31 agadili NetworkManager[1221]: <info>  [1796576011.5149] dhcp4 (wlp9s0): activation: beginning transaction (timeout in 45 seconds)
Dec 06 22:23:33 agadili NetworkManager[1221]: <info>  [1796576013.5153] dhcp6 (wlp9s0): activation: beginning transaction (timeout in 45 seconds)
Dec 06 22:23:33 agadili NetworkManager[1221]: <info>  [1796576013.6830] dhcp6 (wlp9s0): option dhcp6_name_servers   => 'fe80::be22:28ff:fe27:67db'
Dec 06 22:23:33 agadili NetworkManager[1221]: <info>  [1796576013.6831] dhcp6 (wlp9s0): state changed unknown -> bound
Dec 06 22:23:33 agadili NetworkManager[1221]: <info>  [1796576013.7288] dhcp4 (wlp9s0): option dhcp_lease_time      => '86400'
Dec 06 22:23:33 agadili NetworkManager[1221]: <info>  [1796576013.7288] dhcp4 (wlp9s0): option domain_name_servers  => '192.168.0.1'
Dec 06 22:23:33 agadili NetworkManager[1221]: <info>  [1796576013.7288] dhcp4 (wlp9s0): option expiry               => '1796662413'
Dec 06 22:23:33 agadili NetworkManager[1221]: <info>  [1796576013.7288] dhcp4 (wlp9s0): option host_name            => 'agadili'
Dec 06 22:23:33 agadili NetworkManager[1221]: <info>  [1796576013.7288] dhcp4 (wlp9s0): option ip_address           => '192.168.0.179'
Dec 06 22:23:33 agadili NetworkManager[1221]: <info>  [1796576013.7288] dhcp4 (wlp9s0): option next_server          => '192.168.0.1'
Dec 06 22:23:33 agadili NetworkManager[1221]: <info>  [1796576013.7288] dhcp4 (wlp9s0): option requested_broadcast_address => '1'
Dec 06 22:23:33 agadili NetworkManager[1221]: <info>  [1796576013.7289] dhcp4 (wlp9s0): option requested_domain_name => '1'
Dec 06 22:23:33 agadili NetworkManager[1221]: <info>  [1796576013.7289] dhcp4 (wlp9s0): option requested_domain_name_servers => '1'
Dec 06 22:23:33 agadili NetworkManager[1221]: <info>  [1796576013.7289] dhcp4 (wlp9s0): option requested_domain_search => '1'
Dec 06 22:23:33 agadili NetworkManager[1221]: <info>  [1796576013.7289] dhcp4 (wlp9s0): option requested_host_name  => '1'
Dec 06 22:23:33 agadili NetworkManager[1221]: <info>  [1796576013.7289] dhcp4 (wlp9s0): option requested_interface_mtu => '1'
Dec 06 22:23:33 agadili NetworkManager[1221]: <info>  [1796576013.7289] dhcp4 (wlp9s0): option requested_ms_classless_static_routes => '1'
Dec 06 22:23:33 agadili NetworkManager[1221]: <info>  [1796576013.7289] dhcp4 (wlp9s0): option requested_nis_domain => '1'
Dec 06 22:23:33 agadili NetworkManager[1221]: <info>  [1796576013.7289] dhcp4 (wlp9s0): option requested_nis_servers => '1'
Dec 06 22:23:33 agadili NetworkManager[1221]: <info>  [1796576013.7289] dhcp4 (wlp9s0): option requested_ntp_servers => '1'
Dec 06 22:23:33 agadili NetworkManager[1221]: <info>  [1796576013.7289] dhcp4 (wlp9s0): option requested_rfc3442_classless_static_routes => '1'
Dec 06 22:23:33 agadili NetworkManager[1221]: <info>  [1796576013.7289] dhcp4 (wlp9s0): option requested_root_path  => '1'
Dec 06 22:23:33 agadili NetworkManager[1221]: <info>  [1796576013.7289] dhcp4 (wlp9s0): option requested_routers    => '1'
Dec 06 22:23:33 agadili NetworkManager[1221]: <info>  [1796576013.7289] dhcp4 (wlp9s0): option requested_static_routes => '1'
Dec 06 22:23:33 agadili NetworkManager[1221]: <info>  [1796576013.7289] dhcp4 (wlp9s0): option requested_subnet_mask => '1'
Dec 06 22:23:33 agadili NetworkManager[1221]: <info>  [1796576013.7290] dhcp4 (wlp9s0): option requested_time_offset => '1'
Dec 06 22:23:33 agadili NetworkManager[1221]: <info>  [1796576013.7290] dhcp4 (wlp9s0): option requested_wpad       => '1'
Dec 06 22:23:33 agadili NetworkManager[1221]: <info>  [1796576013.7290] dhcp4 (wlp9s0): option routers              => '192.168.0.1'
Dec 06 22:23:33 agadili NetworkManager[1221]: <info>  [1796576013.7290] dhcp4 (wlp9s0): option subnet_mask          => '255.255.255.0'
Dec 06 22:23:33 agadili NetworkManager[1221]: <info>  [1796576013.7290] dhcp4 (wlp9s0): state changed unknown -> bound
Dec 06 22:23:33 agadili NetworkManager[1221]: <info>  [1796576013.7318] device (wlp9s0): state change: ip-config -> ip-check (reason 'none', sys-iface-state: 'managed')
Dec 06 22:23:33 agadili NetworkManager[1221]: <info>  [1796576013.7346] device (wlp9s0): state change: ip-check -> secondaries (reason 'none', sys-iface-state: 'managed')
Dec 06 22:23:33 agadili NetworkManager[1221]: <info>  [1796576013.7349] device (wlp9s0): state change: secondaries -> activated (reason 'none', sys-iface-state: 'managed')
Dec 06 22:23:33 agadili NetworkManager[1221]: <info>  [1796576013.7356] manager: NetworkManager state is now CONNECTED_LOCAL
Dec 06 22:23:33 agadili NetworkManager[1221]: <info>  [1796576013.7456] manager: NetworkManager state is now CONNECTED_SITE
Dec 06 22:23:33 agadili NetworkManager[1221]: <info>  [1796576013.7458] policy: set 'RishiNishanth' (wlp9s0) as default for IPv4 routing and DNS
Dec 06 22:23:33 agadili NetworkManager[1221]: <info>  [1796576013.7497] device (wlp9s0): Activation: successful, device activated.





















sudo resolvectl dns wlp9s0 8.8.8.8 8.8.4.4

sudo resolvectl domain wlp9s0 '~.'

sudo resolvectl flush-caches

resolvectl status wlp9s0

nmcli connection show --active


sudo nmcli connection modify "RishiNishanth" ipv4.ignore-auto-dns yes
sudo nmcli connection modify "RishiNishanth" ipv4.dns "8.8.8.8 8.8.4.4"
sudo nmcli connection down "RishiNishanth"
sudo nmcli connection up "RishiNishanth"














sudo nmcli connection modify "RishiNishanth" ipv4.ignore-auto-dns no
sudo nmcli connection modify "RishiNishanth" ipv4.dns ""
sudo nmcli connection modify "RishiNishanth" ipv6.ignore-auto-dns no
sudo nmcli connection modify "RishiNishanth" ipv6.dns ""





sudo nmcli connection down "RishiNishanth"
sudo nmcli connection up "RishiNishanth"

sudo resolvectl flush-caches
sudo systemctl restart systemd-resolved
