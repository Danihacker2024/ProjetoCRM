const inquirer = require('inquirer')
const chalk = require('chalk')

const fs = require('fs')
const { json } = require('stream/consumers')

console.log('Modulos inicializados')

function menu(){
    inquirer.prompt([{
        type:'list',
        name:'action',
        message:'Opções: ',
        choices: [
            'Pipeline de Vendas',
            'Cadastrar lead',
            'Registrar atividades',
            'Atualizar Lead',
            'Consultar Lead',
            'Remover Lead',
            'Relatorio do Funil de Vendas',
            'Sair'
        ]
    }])
    .then((resp)=>{
        const op = resp['action']
        console.log(op)
        if(op=== 'Pipeline de Vendas')
            exibirPipeline()
        if(op === 'Cadastrar lead'){
            cadastrarLead()
        }else if(op==='Registrar atividades'){
            registrarAtividade()
        }
        else if(op==='Atualizar Lead'){}
        else if(op==='Consultar Lead'){
            consultarLead()
        }
        else if(op==='Remover Lead'){
            removerLead();
        }
        else if(op ==='Relatorio do Funil de Vendas'){
        }else if(op=== 'Sair'){
            console.log(chalk.blue.black('Sair do programa'))
            process.exit()
        }

    }).catch(err => console.log(err))
}

function cadastrarLead(){
    console.log(chalk.bgGreen.black('Bem vindo ao CRM'))
    console.log(chalk.green('Opções'))
    criarLead()
}
function criarLead(){
    inquirer.prompt([{
        name: 'nomeLead',
        message: 'Digite o nome do Lead'
    }]).then(resp=>{
        console.log(resp)
        //alocar o nome da conta
        const nomeLead = resp['nomeLead']
        console.log(nomeLead)
        //criar um diretório para armazenar os dados
        if(!fs.existsSync('leads')){
            fs.mkdirSync('leads')
        }
        if(fs.existsSync(`leads/${nomeLead}.json`)){
            console.log(chalk.bgRed.black('Este lead já existe'))
            criarLead()
            return
        }
        fs.writeFileSync(`leads/${nomeLead}.json`,'{"historico": ""}',function(err){
            console.log(err)
        })
        console.log(chalk.green('Lead criado com sucesso'))
        menu();

    }).catch(err => console.log(err))
}

function registrarAtividade(){
    inquirer.prompt([{
        name: "nomeLead",
        message: "Qual lead deseja atualizar?"
    }]).then((resp)=>{
        const nomeLead = resp['nomeLead']
        if(!verificaLead(nomeLead)){
            return registrarAtividade()
        }
        
        criarAtividade(nomeLead)

    })
}

function verificaLead(nomeLead){
    if(!fs.existsSync(`leads/${nomeLead}.json`)){
        console.log(chalk.bgRed.black(('Este lead não existe')))
        return false
    }
    return true
}

function criarAtividade(nomeLead){
    inquirer.prompt([{
        name:'nomeVendedor',
        message:'Digite o nome do vendedor'
    },
    {
        type:'list',
        name:'statusFunil',
        message:'Qual o status do funil para o lead atual?',
        choices: ['Inicio','Proposta','Negociação','Fechamento']
    },
    {
        name:'historico',
        message:'Digite o histórico da atividade realizada'
    }]).then((resp)=>{
        resp.nomeLead=nomeLead
        const statusFunil = resp['statusFunil']
        const historico = resp['historico']
        const nomeVendedor = resp['nomeVendedor']
        const data = new Date()
        const ano = data.getFullYear();
        const mes = data.getMonth();
        const dia = data.getDate();
        const hora = data.getHours();
        const min = data.getMinutes();
        const sec = data.getSeconds();

        const logAtividade = 'log'+dia+mes+ano+hora+min+sec
        if(!fs.existsSync('atividades'))
            fs.mkdirSync('atividades')
        jsonAtividade = `{"nomeVendedor":"${nomeVendedor}","nomeLead":"${nomeLead}","statusFunil":"${statusFunil}","historico":"${historico}"}`
        fs.writeFileSync(`atividades/${logAtividade}.json`,jsonAtividade,function(err){
           console.log(err)
        })
         console.log(chalk.green('Atividade Criada com sucesso'))
         atualizarHistorico(nomeLead, historico)
    })
}

function atualizarHistorico(nomeLead,historico){
    const leadObj = getLead(nomeLead)
    console.log(leadObj)
    if(!historico){
        console.log(chalk.bgRed.black('Ocorreu um erro, tente novamente'))
        menu()
    }else{
        leadObj.historico = leadObj.historico + "\n" + historico
        fs.writeFileSync(`leads/${nomeLead}.json`,
            JSON.stringify(leadObj),
            function(err){
                console.log(err)
            })
        console.log(chalk.green('Historico atualizado com sucesso'))
        menu()
    }
}

function getLead(nomeLead){
    const leadJson = fs.readFileSync(`leads/${nomeLead}.json`,{
        encoding:"utf-8",
        flag:'r'
    })
    return JSON.parse(leadJson)
}

function exibirPipeline(){
    console.log(chalk.gray('Constato Inicial'))
    console.log(chalk.gray('Proposta apresentada'))
    console.log(chalk.gray('Negociação'))
    console.log(chalk.gray('Fechamento'))
    menu()
}

function consultarLead(){
    inquirer.prompt([{
        name: 'nomeLead',
        message: 'Qual o nome do lead que deseja consultar?'
    }]).then((resp)=>{
        const nomeLead = resp.nomeLead

        if(!verificaLead(nomeLead))
            return consultarLead(nomeLead)
        const leadObj = getLead(nomeLead)
        console.log(chalk.bgBlue.black(`O histórico do lead ${nomeLead} é: ${leadObj.historico}`))
        menu()
    }).catch(err => console.log(err))
}

function removerLead(){
    inquirer.prompt([{
        name: 'nomeLead',
        message: 'Digite o nome do lead que deseja remover:'
    }]).then((resp)=>{
        const nomeLead = resp.nomeLead
        if(!verificaLead(nomeLead))
            return removerLead()
        inquirer.prompt([{
            type: 'confirm',
            name: 'confirmar',
            message: 'Deseja realmente remover o lead?'
        }]).then((resp)=>{
            if(resp.confirmar === true){
                fs.unlinkSync(`leads/${nomeLead}.json`,function(err){
                    console.log(err)
                })
                console.log(`Lead ${nomeLead} excluido com sucesso`)
            }
            menu()
        }).catch(err => (console.log(err)))
    })
}

menu()