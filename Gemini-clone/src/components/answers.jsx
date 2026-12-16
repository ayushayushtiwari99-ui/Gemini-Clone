import { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown'

const Answer = ({ans}) => {

    const [text,settext] = useState("")

    useEffect( () => {
        if(!ans) return;
        settext("")
        let index=0;

         const timer = setInterval(() => {
            index+=7;
            settext(ans.slice(0, index));

         if (index >= ans.length) {
            clearInterval(timer); 
         }
        }, 3);

        return () => clearInterval(timer);

    },[ans])

    return(
        <div>
            <ReactMarkdown>{text}</ReactMarkdown>
        </div>
    )
}

export default Answer;