// Adresse du contrat déployé sur ZKsync Era Testnet
const contractAddress = "0xDB26d85AbA40B95981df78EC05f2Ef3963803066";

// ABI du contrat IoTData.sol (copiée depuis Remix)
const abi = [
  {
    "anonymous": false,
    "inputs": [
      { "indexed": false, "internalType": "string", "name": "deviceId", "type": "string" },
      { "indexed": false, "internalType": "string", "name": "sensorType", "type": "string" },
      { "indexed": false, "internalType": "int256", "name": "value", "type": "int256" },
      { "indexed": false, "internalType": "uint256", "name": "timestamp", "type": "uint256" }
    ],
    "name": "DataStored",
    "type": "event"
  },
  {
    "inputs": [
      { "internalType": "string", "name": "_deviceId", "type": "string" },
      { "internalType": "string", "name": "_sensorType", "type": "string" },
      { "internalType": "int256", "name": "_value", "type": "int256" }
    ],
    "name": "storeData",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "uint256", "name": "_index", "type": "uint256" }
    ],
    "name": "getData",
    "outputs": [
      { "internalType": "string", "name": "", "type": "string" },
      { "internalType": "string", "name": "", "type": "string" },
      { "internalType": "int256", "name": "", "type": "int256" },
      { "internalType": "uint256", "name": "", "type": "uint256" }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getDataCount",
    "outputs": [
      { "internalType": "uint256", "name": "", "type": "uint256" }
    ],
    "stateMutability": "view",
    "type": "function"
  }
];

let provider;
let signer;
let contract;

async function connectWallet() {
  if (typeof window.ethereum === 'undefined') {
    alert("MetaMask n'est pas installé");
    return;
  }

  provider = new ethers.providers.Web3Provider(window.ethereum);
  await provider.send("eth_requestAccounts", []);

  // Force le changement de réseau si nécessaire
  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: '0x138' }], // 312 en hexadécimal
    });
  } catch (switchError) {
    // Si le réseau n'est pas encore ajouté dans MetaMask
    if (switchError.code === 4902) {
      alert("Ajoute d'abord le réseau ZKsync Era Testnet (Chain ID 312) dans MetaMask");
      return;
    }
  }

  // Laisse le temps à MetaMask de mettre à jour le réseau
  await new Promise(resolve => setTimeout(resolve, 1000));

  const network = await provider.getNetwork();
  if (network.chainId !== 312) {
    document.getElementById("status").innerText =
      "❌ Mauvais réseau (Chain ID " + network.chainId + "). Attendu : 312";
    return;
  }

  signer = provider.getSigner();
  const address = await signer.getAddress();
  document.getElementById("status").innerText =
    "✅ Connecté : " + address + " — ZKsync Era Testnet";

  contract = new ethers.Contract(contractAddress, abi, signer);
}

async function storeData() {
  if (!contract) { alert("Connecte d'abord MetaMask"); return; }

  const deviceId = document.getElementById("deviceId").value;
  const sensorType = document.getElementById("sensorType").value;
  const value = parseInt(document.getElementById("value").value);

  try {
    const tx = await contract.storeData(deviceId, sensorType, value);
    document.getElementById("result").innerText =
      "Transaction envoyée : " + tx.hash + "\nEn attente de confirmation...";
    await tx.wait();
    document.getElementById("result").innerText += "\n✅ Confirmée !";
  } catch (err) {
    document.getElementById("result").innerText = "❌ Erreur : " + err.message;
  }
}

async function getData() {
  if (!contract) { alert("Connecte d'abord MetaMask"); return; }

  const index = parseInt(document.getElementById("index").value);
  try {
    const data = await contract.getData(index);
    document.getElementById("result").innerText =
      "Device : " + data[0] +
      "\nSensor : " + data[1] +
      "\nValue : " + data[2] +
      "\nTimestamp : " + new Date(data[3].toNumber() * 1000).toLocaleString();
  } catch (err) {
    document.getElementById("result").innerText = "❌ Erreur : " + err.message;
  }
}

async function getDataCount() {
  if (!contract) { alert("Connecte d'abord MetaMask"); return; }

  try {
    const count = await contract.getDataCount();
    document.getElementById("result").innerText =
      "Nombre total de mesures : " + count.toString();
  } catch (err) {
    document.getElementById("result").innerText = "❌ Erreur : " + err.message;
  }
}