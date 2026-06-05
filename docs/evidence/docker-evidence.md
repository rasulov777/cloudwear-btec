# CloudWear — Docker Evidence
Generated: Fri Jun  5 18:43:00 +05 2026

## docker compose ps
```
NAME            IMAGE                 COMMAND                  SERVICE    CREATED       STATUS                   PORTS
cloudwear-api   networking-backend    "/docker-entrypoint.…"   backend    2 hours ago   Up 2 hours (healthy)     0.0.0.0:3001->3001/tcp, [::]:3001->3001/tcp
cloudwear-db    postgres:16-alpine    "docker-entrypoint.s…"   postgres   2 hours ago   Up 2 hours (healthy)     5432/tcp
cloudwear-web   networking-frontend   "/docker-entrypoint.…"   frontend   2 hours ago   Up 2 hours (unhealthy)   0.0.0.0:80->80/tcp, [::]:80->80/tcp
```

## docker images
```
networking-backend:latest    9c128c697d67        726MB          189MB   U    
networking-db-init:latest    97b14f76a0ef       1.21GB          333MB   U    
networking-frontend:latest   d6e7157aa3ea       96.6MB         26.8MB   U    
postgres:16-alpine           16bc17c64a57        389MB          109MB   U    
```

## docker network inspect
```
[
    {
        "Name": "cloudwear-network",
        "Id": "00ab2402641e759fc646710a4b0ee0d818bd19de0dccae662999345f0640477b",
        "Created": "2026-06-05T11:57:15.357238758Z",
        "Scope": "local",
        "Driver": "bridge",
        "EnableIPv4": true,
        "EnableIPv6": false,
        "IPAM": {
            "Driver": "default",
            "Options": null,
            "Config": [
                {
                    "Subnet": "172.18.0.0/16",
                    "Gateway": "172.18.0.1"
                }
            ]
        },
        "Internal": false,
        "Attachable": false,
        "Ingress": false,
        "ConfigFrom": {
            "Network": ""
        },
        "ConfigOnly": false,
        "Options": {
            "com.docker.network.enable_ipv4": "true",
            "com.docker.network.enable_ipv6": "false"
        },
        "Labels": {
            "com.docker.compose.config-hash": "ce47615aa95d266f3853bf58089870ae80806090aa3da162aa25f69f2c207e95",
            "com.docker.compose.network": "cloudwear-net",
            "com.docker.compose.project": "networking",
            "com.docker.compose.version": "5.1.4"
        },
        "Containers": {
            "0cf5549adc0103e80363002c8980237ac4fb02bd86ceec279e310487c2418f0b": {
                "Name": "cloudwear-web",
                "EndpointID": "3c045b74e8b2ca989230bbc5632b10219722f5401d07d6d78b4adf804b57b0b0",
```

## API Health
```json
{"status":"healthy","service":"CloudWear Wholesale API","version":"1.0.0","uptime":6321,"hostname":"7871d9232ba0","timestamp":"2026-06-05T13:43:03.537Z","environment":"production"}
```

## Frontend Status
HTTP Status: 200
