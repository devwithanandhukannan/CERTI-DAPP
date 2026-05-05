import { useState } from 'react'
import './index.css'
import { createWalletClient, custom } from 'viem'
import { hardhat } from 'viem/chains'
import { abi } from './ABI'
import { readContract, writeContract } from 'viem/actions'

function App() {
  const contractAddr = '0x5FbDB2315678afecb367f032d93F642f64180aa3'
  const [acc, setAcc] = useState("")
  const [client, setClient] = useState(null)
  const [certificates, setCertificate] = useState([])
  const [certificatesById, setCertificateById] = useState()
  const [formData, setFormData] = useState({
    name: '',
    coursename: '',
    grade: '',
    date: ''
  })

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value
    })
  }
  const connectMetaMask = async () => {
    if (!window.ethereum) {
      alert('MetaMask not installed')
      return
    }

    const client = createWalletClient({
      chain: hardhat,
      transport: custom(window.ethereum)
    })

    const addresses = await client.requestAddresses();
    setAcc(addresses[0])
    setClient(client)
  }

  const issueCertificate = async () => {
    const hash = await writeContract(client, {
      address: contractAddr,
      abi: abi,
      functionName: 'setCertificate',
      args: [
        formData.name,
        formData.coursename,
        formData.grade,
        formData.date
      ],
      account: acc,
    })
    console.log(hash);

  }
  const getCount = async () => {
    try {
      const count = await readContract(client, {
        address: contractAddr,
        abi: abi,
        functionName: 'countCertificate'
      })
      return Number(count);
    } catch (error) {
      console.log(error);
    }
  }
  const getCertificateById = async (id) => {
    const cert = await readContract(client,{
      address: contractAddr,
      abi: abi,
      functionName: 'certificates',
      args: [id]
    })
    setCertificateById(cert)
    console.log(cert);
    
  }
  const getCertificate = async () => {
    try {
      let count = await getCount();
      const certs = [];
      for (let i = 1; i <= Number(count); i++) {
        const cert = await readContract(client, {
          address: contractAddr,
          abi: abi,
          functionName: 'certificates',
          args: [i],
        })
        certs.push(cert)
      }
      setCertificate(certs)
    } catch (error) {
      console.log(error);

    }
  }

  return (
  <div className="min-h-screen bg-gray-100 flex flex-col items-center p-6">
    
    {/* Header */}
    <h1 className="text-3xl font-bold mb-4">Certificate DApp</h1>
    <p className="mb-6 text-gray-600">
      Connected Account: <span className="font-mono">{acc || "Not connected"}</span>
    </p>

    {/* Main Container */}
    <div className="flex gap-6 w-full max-w-6xl">

      {/* Left Section */}
      <div className="flex-1 bg-white shadow-lg rounded-xl p-6">

        <h2 className="text-xl font-semibold mb-4">Issue Certificate</h2>

        <div className="flex flex-col gap-3">

          <input
            type="text"
            placeholder="User Name"
            id="name"
            onChange={handleChange}
            className="border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
          />

          <input
            type="text"
            placeholder="Course Name"
            id="coursename"
            onChange={handleChange}
            className="border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
          />

          <input
            type="text"
            placeholder="Grade"
            id="grade"
            onChange={handleChange}
            className="border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
          />

          <input
            type="date"
            id="date"
            onChange={handleChange}
            className="border p-2 rounded"
          />

          <button
            onClick={issueCertificate}
            className="bg-blue-500 text-white p-2 rounded hover:bg-blue-600 transition"
          >
            Issue Certificate
          </button>

          <button
            onClick={getCertificate}
            className="bg-gray-200 p-2 rounded hover:bg-gray-300 transition"
          >
            Fetch Certificates
          </button>
        </div>

        {/* Certificate List */}
        <div className="mt-6 grid gap-4">
          {certificates.map((item, index) => (
            <div
              key={index}
              className="border rounded-lg p-4 shadow-sm bg-gray-50"
            >
              <p><b>Name:</b> {item[0]}</p>
              <p><b>Course:</b> {item[1]}</p>
              <p><b>Grade:</b> {item[2]}</p>
              <p><b>Date:</b> {item[3]}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right Section */}
      <div className="w-80 bg-white shadow-lg rounded-xl p-6 flex flex-col gap-4">

        <button
          onClick={connectMetaMask}
          className="bg-purple-500 text-white p-3 rounded hover:bg-purple-600 transition"
        >
          Connect MetaMask
        </button>

        <input
          type="number"
          placeholder="Enter Certificate ID"
          onChange={(e) => getCertificateById(e.target.value)}
          className="border p-2 rounded"
        />

        {certificatesById && (
          <div className="border p-3 rounded bg-gray-50">
            <p><b>Name:</b> {certificatesById[0]}</p>
            <p><b>Course:</b> {certificatesById[1]}</p>
            <p><b>Grade:</b> {certificatesById[2]}</p>
            <p><b>Date:</b> {certificatesById[3]}</p>
          </div>
        )}

      </div>

    </div>
  </div>
)
}

export default App