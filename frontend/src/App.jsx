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
    <div className="container flex">
      <div className="inputIssueform w-[80%]">
        <p>connect account : {acc}</p>
        <div className="card flex flex-col w-[25%] p-2 bg-[#f2ead5] rounded m-2">
          <h1 className='text-lg font-bold'>Issue Certificate</h1>

          <label htmlFor="name">User Name</label>
          <input type="text" placeholder='Name' id='name' onChange={handleChange} />

          <label htmlFor="coursename">Course Name</label>
          <input type="text" placeholder='Course Name' id='coursename' onChange={handleChange} />

          <label htmlFor="grade">Grade</label>
          <input type="text" id="grade" placeholder='Grade' onChange={handleChange} />

          <label htmlFor="date">Date</label>
          <input type="date" id="date" onChange={handleChange} />

          <button className='bg-blue-200 p-3 rounded mt-2' onClick={issueCertificate}>
            Issue Certificate
          </button>
          <button onClick={getCertificate}>get certificate</button>
        </div>
        <div>
          {certificates.map((item, index) => (
            <div key={index} className="border p-2 m-2">
              <p><b>Name:</b> {item[0]}</p>
              <p><b>Course:</b> {item[1]}</p>
              <p><b>Grade:</b> {item[2]}</p>
              <p><b>Date:</b> {item[3]}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="rightContainer">
        <button
          onClick={connectMetaMask}
          className='bg-red-200 p-5 rounded m-2'
        >
          Connect to MetaMask
        </button>

        <input type="number" name="" id="" onChange={(e)=>{getCertificateById(e.target.value)}} />
      </div>
    </div>
  )
}

export default App