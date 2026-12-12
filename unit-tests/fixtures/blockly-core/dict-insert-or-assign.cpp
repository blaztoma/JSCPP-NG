#include <iostream>
#include <map>
#include <string>
using namespace std;

int main(){map<string,int> a;a.insert_or_assign("x",3);a.insert_or_assign("x",4);cout<<a.at("x");return 0;}
